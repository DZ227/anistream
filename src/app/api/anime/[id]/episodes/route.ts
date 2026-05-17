import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/db'
import Episode from '@/models/Episode'
import Anime from '@/models/Anime'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const anime = await Anime.findOne({
      $or: [{ _id: params.id.match(/^[a-f\d]{24}$/i) ? params.id : null }, { slug: params.id }],
    }).lean()
    if (!anime) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const episodes = await Episode.find({ anime_id: (anime as any)._id })
      .sort({ season_number: 1, episode_number: 1 })
      .lean()
    return NextResponse.json(episodes)
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin')
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    await dbConnect()
    const body    = await req.json()
    const episode = await Episode.create({ ...body, anime_id: params.id })
    return NextResponse.json(episode, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Server error' }, { status: 500 })
  }
}
