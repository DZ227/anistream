import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Anime from '@/models/Anime'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/anime?page=1&limit=30&genre=Action&status=Ongoing&type=TV&sort=popular
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)

    const page   = Number(searchParams.get('page')  ?? 1)
    const limit  = Number(searchParams.get('limit') ?? 30)
    const genre  = searchParams.get('genre')
    const status = searchParams.get('status')
    const type   = searchParams.get('type')
    const sort   = searchParams.get('sort') ?? 'latest'
    const year   = searchParams.get('year')
    const season = searchParams.get('season')
    const lang   = searchParams.get('lang')  // sub | dub | both

    const filter: Record<string, unknown> = {}
    if (genre)  filter.genres = genre
    if (status) filter.status = status
    if (type)   filter.type   = type
    if (year)   filter['premiered.year'] = Number(year)
    if (season) filter['premiered.season'] = season

    const sortMap: Record<string, Record<string, 1|-1>> = {
      latest:  { created_at: -1 },
      popular: { view_count: -1 },
      rating:  { rating: -1 },
      az:      { 'title.english': 1 },
    }

    const skip = (page - 1) * limit
    const [anime, total] = await Promise.all([
      Anime.find(filter)
        .sort(sortMap[sort] ?? sortMap.latest)
        .skip(skip)
        .limit(limit)
        .select('-synopsis -background')   // lighter payload for lists
        .lean(),
      Anime.countDocuments(filter),
    ])

    return NextResponse.json({
      success: true,
      data: anime,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

// POST /api/anime — admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await dbConnect()
    const body = await req.json()

    // Auto-generate slug from English title
    if (!body.slug) {
      body.slug = body.title.english
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim()
    }

    const anime = await Anime.create(body)
    return NextResponse.json({ success: true, data: anime }, { status: 201 })
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: 'Slug already exists' }, { status: 409 })
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}