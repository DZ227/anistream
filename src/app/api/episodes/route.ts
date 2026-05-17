import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Episode from '@/models/Episode'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/episodes?anime_id=xxx&season=1
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const anime_id = searchParams.get('anime_id')
    const season   = searchParams.get('season')
    const ep_id    = searchParams.get('id')

    // Single episode with video sources (for the watch page)
    if (ep_id) {
      const episode = await Episode.findById(ep_id).lean()
      if (!episode) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
      Episode.findByIdAndUpdate(ep_id, { $inc: { view_count: 1 } }).exec()
      return NextResponse.json({ success: true, data: episode })
    }

    const filter: Record<string, unknown> = {}
    if (anime_id) filter.anime_id = anime_id
    if (season)   filter.season_number = Number(season)

    const episodes = await Episode.find(filter)
      .sort({ season_number: 1, episode_number: 1 })
      .lean()

    return NextResponse.json({ success: true, data: episodes })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

// POST /api/episodes — admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    await dbConnect()
    const body = await req.json()
    const episode = await Episode.create(body)
    return NextResponse.json({ success: true, data: episode }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}