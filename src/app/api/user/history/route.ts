import { NextResponse }    from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions }      from '@/lib/auth'
import dbConnect            from '@/lib/db'
import User                 from '@/models/User'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await dbConnect()
  const user = await User.findById(session.user.id)
    .populate({ path: 'watch_history.anime_id', select: 'title slug poster_url episodes_count rating' })
    .populate({ path: 'watch_history.episode_id', select: 'episode_number title thumbnail_url' })
    .lean()

  return NextResponse.json({ data: user?.watch_history ?? [] })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { anime_id, episode_id, progress, completed } = await req.json()
  if (!anime_id || !episode_id) {
    return NextResponse.json({ error: 'anime_id and episode_id are required' }, { status: 400 })
  }

  await dbConnect()
  const user = await User.findById(session.user.id)
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const existing = user.watch_history.find(
    (h: { anime_id: unknown; episode_id: unknown }) =>
      h.anime_id?.toString() === anime_id && h.episode_id?.toString() === episode_id
  )

  if (existing) {
    existing.progress  = progress ?? existing.progress
    existing.completed = completed ?? existing.completed
    existing.watched_at = new Date()
  } else {
    user.watch_history.push({ anime_id, episode_id, progress: progress ?? 0, completed: completed ?? false, watched_at: new Date() })
    if (user.watch_history.length > 200) user.watch_history.shift()
  }

  await user.save()
  return NextResponse.json({ success: true })
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { episode_id } = await req.json()
  await dbConnect()

  await User.findByIdAndUpdate(session.user.id, {
    $pull: { watch_history: { episode_id } },
  })

  return NextResponse.json({ success: true })
}
