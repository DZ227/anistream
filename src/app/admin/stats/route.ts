import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/db'
import Anime from '@/models/Anime'
import User from '@/models/User'
import Episode from '@/models/Episode'

function adminOnly() {
  return async function(req: Request, handler: () => Promise<NextResponse>) {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return handler()
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await dbConnect()

  // Views per day for last 7 days using aggregation
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const [animeCount, userCount, episodeCount] = await Promise.all([
    Anime.countDocuments(),
    User.countDocuments(),
    Episode.countDocuments(),
  ])

  // Top anime by views
  const topAnime = await Anime.find()
    .sort({ view_count: -1 })
    .limit(5)
    .select('title slug view_count rating poster_url')
    .lean()

  // New users over time (last 7 days)
  const newUsersPerDay = await User.aggregate([
    { $match: { created_at: { $gte: sevenDaysAgo } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } },
      count: { $sum: 1 },
    }},
    { $sort: { _id: 1 } },
  ])

  return NextResponse.json({
    success: true,
    data: { animeCount, userCount, episodeCount, topAnime, newUsersPerDay },
  })
}