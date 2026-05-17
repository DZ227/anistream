'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Play, Clock } from 'lucide-react'
import type { IEpisode } from '@/models/Episode'

interface EpisodeListProps {
  episodesBySeason: Record<number, IEpisode[]>
  animeSlug:        string
  currentEpisode:   number | null
}

export default function EpisodeList({ episodesBySeason, animeSlug, currentEpisode }: EpisodeListProps) {
  const seasons      = Object.keys(episodesBySeason).map(Number).sort((a, b) => a - b)
  const [season, setSeason] = useState(seasons[0] ?? 1)
  const episodes     = episodesBySeason[season] ?? []
  const [view, setView] = useState<'grid' | 'list'>('grid')

  return (
    <div>
      {/* Season tabs */}
      {seasons.length > 1 && (
        <div className="flex gap-2 mb-4">
          {seasons.map(s => (
            <button
              key={s}
              onClick={() => setSeason(s)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                s === season
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'border-white/10 text-white/50 hover:border-white/20 hover:text-white'
              }`}
            >
              Season {s}
            </button>
          ))}
        </div>
      )}

      {/* View toggle */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-white/40">{episodes.length} episodes</span>
        <div className="flex gap-1">
          {(['grid', 'list'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-2.5 py-1 rounded text-xs transition-all ${view === v ? 'bg-white/15 text-white' : 'text-white/40 hover:text-white'}`}>
              {v === 'grid' ? '⊞' : '≡'}
            </button>
          ))}
        </div>
      </div>

      {/* Episodes */}
      {view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {episodes.map(ep => {
            const isCurrent = ep.episode_number === currentEpisode
            return (
              <Link key={ep._id.toString()} href={`/watch/${animeSlug}/${ep.episode_number}`}
                className={`group relative rounded-xl overflow-hidden border transition-all ${
                  isCurrent ? 'border-indigo-500/50' : 'border-white/5 hover:border-indigo-500/30'
                }`}
              >
                <div className="relative aspect-video bg-[#141c2e]">
                  {ep.thumbnail_url
                    ? <Image src={ep.thumbnail_url} alt="" fill className="object-cover" sizes="200px" />
                    : <div className="absolute inset-0 flex items-center justify-center text-white/20 text-2xl font-bold">{ep.episode_number}</div>
                  }
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                    <Play className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity fill-white" />
                  </div>
                  {isCurrent && (
                    <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-indigo-600 rounded text-[10px] font-bold">NOW</div>
                  )}
                </div>
                <div className="p-2">
                  <p className="text-xs font-semibold text-indigo-400">Ep {ep.episode_number}</p>
                  <p className="text-xs text-white/70 truncate">{ep.title ?? `Episode ${ep.episode_number}`}</p>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="space-y-1.5">
          {episodes.map(ep => {
            const isCurrent = ep.episode_number === currentEpisode
            return (
              <Link key={ep._id.toString()} href={`/watch/${animeSlug}/${ep.episode_number}`}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all group ${
                  isCurrent ? 'border-indigo-500/30 bg-indigo-500/10' : 'border-white/5 hover:border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="relative w-24 h-14 rounded-lg flex-shrink-0 bg-[#141c2e] overflow-hidden">
                  {ep.thumbnail_url
                    ? <Image src={ep.thumbnail_url} alt="" fill className="object-cover" sizes="96px" />
                    : <div className="absolute inset-0 flex items-center justify-center text-white/20 font-bold">{ep.episode_number}</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-indigo-400 font-semibold">Episode {ep.episode_number}</p>
                  <p className="text-sm text-white/80 truncate font-medium">{ep.title ?? `Episode ${ep.episode_number}`}</p>
                  {ep.duration && (
                    <p className="flex items-center gap-1 text-xs text-white/40 mt-0.5">
                      <Clock className="w-3 h-3" />{ep.duration} min
                    </p>
                  )}
                </div>
                <Play className="w-5 h-5 text-white/30 group-hover:text-indigo-400 transition-colors flex-shrink-0" />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
