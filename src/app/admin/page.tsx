import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AdminDashboard from './AdminDashboard'
import dbConnect from '@/lib/db'
import Anime from '@/models/Anime'
import User from '@/models/User'
import Episode from '@/models/Episode'
import Comment from '@/models/Comment'

// Middleware-style guard — also add to middleware.ts
export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') redirect('/')

  await dbConnect()
  const [totalAnime, totalUsers, totalEpisodes, flaggedComments] = await Promise.all([
    Anime.countDocuments(),
    User.countDocuments(),
    Episode.countDocuments(),
    Comment.countDocuments({ is_deleted: false, likes_count: { $lt: -5 } }),
  ])

  const recentAnime = await Anime.find()
    .sort({ created_at: -1 })
    .limit(10)
    .select('title slug type status rating view_count poster_url created_at')
    .lean()

  const recentUsers = await User.find()
    .sort({ created_at: -1 })
    .limit(10)
    .select('username email role created_at watch_history')
    .lean()

  return (
    <AdminDashboard
      stats={{ totalAnime, totalUsers, totalEpisodes, flaggedComments }}
      recentAnime={JSON.parse(JSON.stringify(recentAnime))}
      recentUsers={JSON.parse(JSON.stringify(recentUsers))}
    />
  )
}