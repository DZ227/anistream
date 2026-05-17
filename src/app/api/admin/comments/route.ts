import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/db'
import Comment from '@/models/Comment'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await dbConnect()

  const flagged = await Comment.find({ is_deleted: false })
    .populate('user_id', 'username')
    .populate('anime_id', 'title slug')
    .sort({ created_at: -1 })
    .limit(50)
    .lean()

  return NextResponse.json({ success: true, data: flagged })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await dbConnect()

  const { comment_id } = await req.json()
  await Comment.findByIdAndUpdate(comment_id, { is_deleted: true })
  return NextResponse.json({ success: true })
}