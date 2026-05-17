import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import User from '@/models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    await dbConnect()
    const user = await User.findById(session.user.id)
      .populate('watchlist', 'title slug poster_url status type rating')
      .lean()
    return NextResponse.json({ success: true, data: user?.watchlist ?? [] })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

// POST — add to watchlist
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    await dbConnect()
    const { anime_id } = await req.json()
    await User.findByIdAndUpdate(session.user.id, { $addToSet: { watchlist: anime_id } })
    return NextResponse.json({ success: true, message: 'Added to watchlist' })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

// DELETE — remove from watchlist
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    await dbConnect()
    const { anime_id } = await req.json()
    await User.findByIdAndUpdate(session.user.id, { $pull: { watchlist: anime_id } })
    return NextResponse.json({ success: true, message: 'Removed from watchlist' })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}