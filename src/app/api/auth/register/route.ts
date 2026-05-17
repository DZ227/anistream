import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import dbConnect from '@/lib/db'
import User from '@/models/User'

const schema = z.object({
  username: z.string().min(3).max(30),
  email:    z.string().email(),
  password: z.string().min(6),
})

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })

    const { username, email, password } = parsed.data
    await dbConnect()

    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] })
    if (exists) return NextResponse.json({ error: 'Email or username already taken' }, { status: 409 })

    await User.create({ username, email: email.toLowerCase(), password })
    return NextResponse.json({ message: 'Account created' }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
