'use client'

import { useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { IEpisode } from '@/models/Episode'

interface Props {
  episodes: IEpisode[]
  animeSlug: string
  currentEpisodeNumber: number
  animeTitle: string
}

export default function EpisodeSidebar({ episodes, animeSlug, currentEpisodeNumber, animeTitle }: Props) {
  const activeRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [currentEpisodeNumber])

  return (
    <div className="lg:w-72 xl:w-80 bg-bg2 border-t lg:border-t-0 lg:border-l border-border flex flex-col lg:max-h-screen lg:sticky lg:top-0">
      <div className="p-4 border-b border-border flex-shrink-0">
        <h3 className="font-display font-bold text-sm">{animeTitle}</h3>
        <p className="text-xs text-muted mt-0.5">{episodes.length} Episodes</p>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {episodes.map(ep => {
          const isCurrent = ep.episode_number === currentEpisodeNumber
          return (
            <Link
              key={ep._id.toString()}
              href={`/watch/${animeSlug}/${ep.episode_number}`}
              ref={isCurrent ? activeRef : undefined}
              className={`flex gap-3 p-2 rounded-lg border mb-1 transition-all ${
                isCurrent
                  ? 'border-indigo-500/30 bg-indigo-500/10'
                  : 'border-transparent hover:bg-bg3 hover:border-border'
              }`}
            >
              {/* Thumbnail */}
              <div className="relative w-20 h-12 rounded flex-shrink-0 bg-bg3 overflow-hidden">
                {ep.thumbnail_url ? (
                  <Image src={ep.thumbnail_url} alt="" fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted text-xs font-display">
                    {ep.episode_number}
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute inset-0 bg-indigo-500/60 flex items-center justify-center text-white text-base">
                    ▶
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-display font-bold text-indigo-400 uppercase tracking-wide">
                  Ep {ep.episode_number}
                </p>
                <p className="text-xs font-display font-semibold text-slate-200 truncate">
                  {ep.title ?? `Episode ${ep.episode_number}`}
                </p>
                {ep.duration && (
                  <p className="text-[10px] text-muted mt-0.5">{ep.duration} min</p>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}