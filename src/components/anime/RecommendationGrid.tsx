'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { IAnimeType } from '@/types'

interface Props {
  genres:      string[]
  excludeSlug: string
}

export default function RecommendationGrid({ genres, excludeSlug }: Props) {
  const [items,   setItems]   = useState<IAnimeType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!genres.length) { setLoading(false); return }
    const genre = genres[0]
    fetch(`/api/anime?genre=${encodeURIComponent(genre)}&limit=12&sort=popular`)
      .then(r => r.json())
      .then(d => {
        const filtered = (d.data ?? []).filter((a: IAnimeType) => a.slug !== excludeSlug)
        setItems(filtered.slice(0, 10))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [genres, excludeSlug])

  if (loading) return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[2/3] bg-white/10 rounded-xl mb-2" />
          <div className="h-3 bg-white/10 rounded mb-1" />
        </div>
      ))}
    </div>
  )

  if (!items.length) return (
    <p className="text-white/40 text-sm py-6 text-center">No related anime found.</p>
  )

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {items.map(anime => (
        <Link key={anime._id} href={`/anime/${anime.slug}`} className="group">
          <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[#141c2e] mb-2">
            <Image
              src={anime.poster_url}
              alt={anime.title.english}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="200px"
            />
          </div>
          <p className="text-xs font-semibold truncate group-hover:text-indigo-400 transition-colors">
            {anime.title.english}
          </p>
          <p className="text-[10px] text-white/40">{anime.type} · {anime.status}</p>
        </Link>
      ))}
    </div>
  )
}
