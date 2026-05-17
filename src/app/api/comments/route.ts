import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Comment from '@/models/Comment'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/comments?anime_id=xxx&page=1
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const anime_id = searchParams.get('anime_id')
    const page     = Number(searchParams.get('page') ?? 1)
    const limit    = 20

    // Get top-level comments
    const [comments, total] = await Promise.all([
      Comment.find({ anime_id, parent_id: null, is_deleted: false })
        .populate('user_id', 'username profile_picture')
        .sort({ created_at: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Comment.countDocuments({ anime_id, parent_id: null, is_deleted: false }),
    ])

    // Attach replies to each top-level comment
    const commentIds = comments.map(c => c._id)
    const replies = await Comment.find({ parent_id: { $in: commentIds }, is_deleted: false })
      .populate('user_id', 'username profile_picture')
      .sort({ created_at: 1 })
      .lean()

    const withReplies = comments.map(c => ({
      ...c,
      replies: replies.filter(r => r.parent_id?.toString() === c._id.toString()),
    }))

    return NextResponse.json({
      success: true,
      data: withReplies,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

// POST — create comment or reply
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ success: false, error: 'Must be logged in' }, { status: 401 })
    await dbConnect()
    const { anime_id, content, parent_id } = await req.json()

    if (!content?.trim()) {
      return NextResponse.json({ success: false, error: 'Content is required' }, { status: 400 })
    }

    const comment = await Comment.create({
      user_id: session.user.id,
      anime_id,
      content: content.trim().slice(0, 2000),
      parent_id: parent_id ?? null,
    })

    await comment.populate('user_id', 'username profile_picture')
    return NextResponse.json({ success: true, data: comment }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}