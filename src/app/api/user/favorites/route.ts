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
    .populate({ path: 'favorites', select: 'title slug poster_url episodes_count rating status type' })
    .lean()

  return NextResponse.json({ data: user?.favorites ?? [] })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { anime_id } = await req.json()
  if (!anime_id) return NextResponse.json({ error: 'anime_id is required' }, { status: 400 })

  await dbConnect()
  await User.findByIdAndUpdate(session.user.id, {
    $addToSet: { favorites: anime_id },
  })

  return NextResponse.json({ success: true })
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { anime_id } = await req.json()
  await dbConnect()

  await User.findByIdAndUpdate(session.user.id, {
    $pull: { favorites: anime_id },
  })

  return NextResponse.json({ success: true })
}
