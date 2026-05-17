import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Anime from '@/models/Anime'
import Episode from '@/models/Episode'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    await dbConnect()
    const anime = await Anime.findOne({ slug: params.slug }).lean()
    if (!anime) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })

    // Increment view count (fire-and-forget, don't await)
    Anime.findByIdAndUpdate(anime._id, { $inc: { view_count: 1 } }).exec()

    // Attach episodes grouped by season
    const episodes = await Episode.find({ anime_id: anime._id })
      .sort({ season_number: 1, episode_number: 1 })
      .select('-video_sources')  // don't expose sources in detail page
      .lean()

    return NextResponse.json({ success: true, data: { ...anime, episodes } })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    await dbConnect()
    const body = await req.json()
    const anime = await Anime.findOneAndUpdate({ slug: params.slug }, body, {
      new: true, runValidators: true,
    })
    if (!anime) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: anime })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    await dbConnect()
    const anime = await Anime.findOneAndDelete({ slug: params.slug })
    if (!anime) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
    // Also delete all episodes
    await Episode.deleteMany({ anime_id: anime._id })
    return NextResponse.json({ success: true, message: 'Deleted successfully' })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}