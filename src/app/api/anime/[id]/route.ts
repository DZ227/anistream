import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/db'
import Anime from '@/models/Anime'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const anime = await Anime.findOne({
      $or: [{ _id: params.id.match(/^[a-f\d]{24}$/i) ? params.id : null }, { slug: params.id }],
    }).lean()
    if (!anime) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    // bump view count async
    Anime.findByIdAndUpdate((anime as any)._id, { $inc: { view_count: 1 } }).exec()
    return NextResponse.json(anime)
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin')
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    await dbConnect()
    const body  = await req.json()
    const anime = await Anime.findByIdAndUpdate(params.id, body, { new: true, runValidators: true }).lean()
    if (!anime) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(anime)
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin')
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    await dbConnect()
    await Anime.findByIdAndDelete(params.id)
    return NextResponse.json({ message: 'Deleted' })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
