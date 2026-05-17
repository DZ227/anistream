import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import User from '@/models/User'

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const { username, email, password } = await req.json()

    if (!username || !email || !password) {
      return NextResponse.json({ success: false, error: 'All fields required' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ success: false, error: 'Password too short' }, { status: 400 })
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] })
    if (exists) {
      return NextResponse.json({ success: false, error: 'Email or username taken' }, { status: 409 })
    }

    const user = await User.create({ username, email, password })
    return NextResponse.json({
      success: true,
      data: { id: user._id, username: user.username, email: user.email },
    }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}