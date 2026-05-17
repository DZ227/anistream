import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import Anime from '@/models/Anime'

// GET /api/search?q=demon+slayer&limit=10
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const q     = searchParams.get('q')?.trim()
    const limit = Number(searchParams.get('limit') ?? 10)

    if (!q || q.length < 2) {
      return NextResponse.json({ success: true, data: [] })
    }

    // Use MongoDB text index for full-text search
    const results = await Anime.find(
      { $text: { $search: q } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit)
      .select('title slug poster_url type status rating genres')
      .lean()

    // Fallback to regex if text index returns nothing
    if (results.length === 0) {
      const regex = new RegExp(q, 'i')
      const fallback = await Anime.find({
        $or: [
          { 'title.english': regex },
          { 'title.japanese': regex },
          { 'title.synonyms': regex },
        ]
      })
        .limit(limit)
        .select('title slug poster_url type status rating genres')
        .lean()
      return NextResponse.json({ success: true, data: fallback })
    }

    return NextResponse.json({ success: true, data: results })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}