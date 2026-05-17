import { NextResponse }    from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions }      from '@/lib/auth'
import dbConnect            from '@/lib/db'
import User                 from '@/models/User'
import { z }               from 'zod'

const schema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).optional(),
  email:    z.string().email().optional(),
  avatar:   z.string().url().optional(),
  bio:      z.string().max(300).optional(),
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await dbConnect()
  const user = await User.findById(session.user.id)
    .select('-password')
    .lean()

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  return NextResponse.json({ data: user })
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body   = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  await dbConnect()

  if (parsed.data.username) {
    const taken = await User.findOne({
      username: parsed.data.username,
      _id: { $ne: session.user.id },
    })
    if (taken) return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
  }

  if (parsed.data.email) {
    const taken = await User.findOne({
      email: parsed.data.email,
      _id: { $ne: session.user.id },
    })
    if (taken) return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
  }

  const updated = await User.findByIdAndUpdate(
    session.user.id,
    { $set: parsed.data },
    { new: true, select: '-password' }
  ).lean()

  return NextResponse.json({ success: true, data: updated })
}
