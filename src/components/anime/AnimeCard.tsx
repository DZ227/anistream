'use client'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Star, Eye, Play } from 'lucide-react'
import { Badge, statusVariant } from '@/components/ui/Badge'
import { formatViews } from '@/lib/utils'
import type { IAnimeType } from '@/types'

interface AnimeCardProps {
  anime: IAnimeType
}

export default function AnimeCard({ anime }: AnimeCardProps) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Link href={`/anime/${anime.slug}`} className="block group">
        <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#111827]">
          <Image
            src={anime.poster_url}
            alt={anime.title.english}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
            <div className="flex items-center gap-2 text-xs text-white/80">
              <Eye className="w-3.5 h-3.5" />
              <span>{formatViews(anime.view_count)}</span>
            </div>
            <div className="ml-auto flex items-center gap-1.5 bg-indigo-600 rounded-lg px-2.5 py-1.5 text-xs font-medium">
              <Play className="w-3 h-3 fill-white" /> Watch
            </div>
          </div>

          {/* Status badge */}
          <div className="absolute top-2 left-2">
            <Badge variant={statusVariant(anime.status)}>{anime.status}</Badge>
          </div>

          {/* Type badge */}
          <div className="absolute top-2 right-2">
            <Badge variant="type">{anime.type}</Badge>
          </div>
        </div>

        <div className="mt-2.5 px-0.5">
          <h3 className="text-sm font-semibold truncate group-hover:text-indigo-400 transition-colors">
            {anime.title.english}
          </h3>
          <div className="flex items-center justify-between mt-1 text-xs text-white/40">
            <span>{anime.episodes_count ? `${anime.episodes_count} eps` : 'TBA'}</span>
            {anime.rating > 0 && (
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                {anime.rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
