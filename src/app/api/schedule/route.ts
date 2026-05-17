import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Episode from '@/models/Episode'
import Anime from '@/models/Anime'

// GET /api/schedule?week=current&timezone=UTC
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)

    // Get currently airing anime
    const ongoingAnime = await Anime.find({ status: 'Ongoing' })
      .select('title slug poster_url genres')
      .lean()

    // Get latest episodes with aired dates in current week
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay() + 1)  // Monday
    startOfWeek.setHours(0, 0, 0, 0)

    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 7)

    const episodes = await Episode.find({
      anime_id: { $in: ongoingAnime.map(a => a._id) },
      aired_date: { $gte: startOfWeek, $lt: endOfWeek },
    })
      .populate('anime_id', 'title slug poster_url genres')
      .sort({ aired_date: 1 })
      .lean()

    // Group by day of week (0=Mon ... 6=Sun)
    const grouped: Record<number, any[]> = { 0:[],1:[],2:[],3:[],4:[],5:[],6:[] }
    for (const ep of episodes) {
      const day = new Date(ep.aired_date!).getDay()
      // Convert from JS (0=Sun) to our (0=Mon) format
      const adjustedDay = day === 0 ? 6 : day - 1
      grouped[adjustedDay].push({
        anime:    ep.anime_id,
        episode:  ep.episode_number,
        aired_at: ep.aired_date,
      })
    }

    return NextResponse.json({ success: true, data: grouped })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}