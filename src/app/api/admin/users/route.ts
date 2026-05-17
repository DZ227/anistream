import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/db'
import User from '@/models/User'

async function isAdmin() {
  const session = await getServerSession(authOptions)
  return session?.user.role === 'admin'
}

// GET /api/admin/users?page=1&role=user&search=
export async function GET(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await dbConnect()

  const { searchParams } = new URL(req.url)
  const page   = Number(searchParams.get('page') ?? 1)
  const limit  = 20
  const role   = searchParams.get('role')
  const search = searchParams.get('search')

  const filter: Record<string, unknown> = {}
  if (role) filter.role = role
  if (search) {
    const rx = new RegExp(search, 'i')
    filter.$or = [{ username: rx }, { email: rx }]
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password -watch_history -watchlist -favorites')
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ])

  return NextResponse.json({
    success: true,
    data: users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

// PUT /api/admin/users — ban/unban, change role
export async function PUT(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await dbConnect()

  const { user_id, action, role } = await req.json()

  const update: Record<string, unknown> = {}
  if (action === 'ban')   update.isBanned = true
  if (action === 'unban') update.isBanned = false
  if (role)               update.role = role

  const user = await User.findByIdAndUpdate(user_id, update, { new: true })
    .select('-password')
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  return NextResponse.json({ success: true, data: user })
}