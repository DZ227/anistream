'use client'

import { useState } from 'react'
import Image           from 'next/image'
import Link            from 'next/link'
import { useSession }  from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Plus, Check, Share2, Play, Star, ChevronDown, ChevronUp } from 'lucide-react'
import EpisodeList        from '@/components/anime/EpisodeList'
import CommentSection     from '@/components/anime/CommentSection'
import RecommendationGrid from '@/components/anime/RecommendationGrid'
import type { IAnime }   from '@/models/Anime'
import type { IEpisode } from '@/models/Episode'

interface AnimeWithEpisodes extends IAnime { episodes: IEpisode[] }

export default function AnimeDetailClient({ anime }: { anime: AnimeWithEpisodes }) {
  const { data: session } = useSession()
  const [activeTab,         setActiveTab]         = useState<'episodes'|'comments'|'trailer'|'related'>('episodes')
  const [synopsisExpanded,  setSynopsisExpanded]  = useState(false)
  const [inWatchlist,       setInWatchlist]       = useState(false)
  const [isFavorite,        setIsFavorite]        = useState(false)
  const [userRating,        setUserRating]        = useState(0)

  const episodesBySeason = anime.episodes.reduce<Record<number, IEpisode[]>>((acc, ep) => {
    const s = ep.season_number ?? 1
    if (!acc[s]) acc[s] = []
    acc[s].push(ep)
    return acc
  }, {})

  async function toggleWatchlist() {
    if (!session) return
    await fetch('/api/user/watchlist', {
      method:  inWatchlist ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ anime_id: anime._id }),
    })
    setInWatchlist(!inWatchlist)
  }

  async function toggleFavorite() {
    if (!session) return
    await fetch('/api/user/favorites', {
      method:  isFavorite ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ anime_id: anime._id }),
    })
    setIsFavorite(!isFavorite)
  }

  const firstEpisode = anime.episodes.sort((a, b) => a.episode_number - b.episode_number)[0]

  return (
    <div className="min-h-screen bg-[#080b14]">
      {/* Banner */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        {anime.banner_url
          ? <Image src={anime.banner_url} alt={anime.title.english} fill className="object-cover brightness-[0.3]" priority />
          : <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/30 to-purple-900/30" />
        }
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#080b14]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080b14] via-[#080b14]/50 to-transparent" />
      </div>

      {/* Main */}
      <div className="max-w-[1400px] mx-auto px-4 -mt-40 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">

          {/* Left */}
          <div className="flex md:flex-col gap-4 items-start">
            <div className="relative w-[140px] md:w-full aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 flex-shrink-0">
              <Image src={anime.poster_url} alt={anime.title.english} fill className="object-cover" sizes="200px" />
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 flex items-center gap-2 w-full">
              <Star className="w-4 h-4 text-amber-400 fill-current flex-shrink-0" />
              <span className="text-amber-400 font-bold text-lg font-display">{anime.rating.toFixed(1)}</span>
              <span className="text-white/40 text-xs">{anime.rating_count.toLocaleString()} ratings</span>
            </div>

            {session && (
              <div className="w-full">
                <p className="text-xs text-white/40 mb-1">Your rating</p>
                <div className="flex gap-0.5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                    <button key={n} onClick={() => setUserRating(n)}
                      className={`text-base transition-colors ${n <= userRating ? 'text-amber-400' : 'text-white/20 hover:text-amber-400'}`}>★</button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 w-full">
              {firstEpisode && (
                <Link href={`/watch/${anime.slug}/${firstEpisode.episode_number}`}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-sm py-2.5 rounded-xl hover:opacity-90 transition-all">
                  <Play className="w-4 h-4 fill-current" />Watch Now
                </Link>
              )}
              <button onClick={toggleWatchlist}
                className={`flex items-center justify-center gap-2 font-semibold text-sm py-2.5 rounded-xl border transition-all ${
                  inWatchlist ? 'border-green-500/40 text-green-400 bg-green-500/10' : 'border-white/10 text-white/60 hover:border-indigo-500 hover:text-indigo-400'
                }`}>
                {inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {inWatchlist ? 'In Watchlist' : 'Watchlist'}
              </button>
              <button onClick={toggleFavorite}
                className={`flex items-center justify-center gap-2 font-semibold text-sm py-2.5 rounded-xl border transition-all ${
                  isFavorite ? 'border-red-500/40 text-red-400 bg-red-500/10' : 'border-white/10 text-white/60 hover:border-red-500 hover:text-red-400'
                }`}>
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Favorited' : 'Favorite'}
              </button>
              <button onClick={() => navigator.share?.({ title: anime.title.english, url: window.location.href })}
                className="flex items-center justify-center gap-2 border border-white/10 text-white/60 font-semibold text-sm py-2.5 rounded-xl hover:border-white/20 hover:text-white transition-all">
                <Share2 className="w-4 h-4" />Share
              </button>
            </div>
          </div>

          {/* Right */}
          <div className="pt-2">
            <h1 className="font-display font-extrabold text-3xl md:text-4xl leading-tight mb-1">{anime.title.english}</h1>
            {anime.title.japanese && <p className="text-white/40 text-sm mb-4">{anime.title.japanese}</p>}

            <div className="flex flex-wrap gap-2 mb-5">
              {anime.genres.map(g => (
                <Link key={g} href={`/main/anime?genre=${encodeURIComponent(g)}`}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-colors">
                  {g}
                </Link>
              ))}
            </div>

            {/* Info grid */}
            <div className="bg-[#141c2e] border border-white/8 rounded-xl p-4 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 mb-5 text-sm">
              {[
                ['Type',      anime.type],
                ['Status',    anime.status, anime.status === 'Ongoing' ? 'text-green-400' : 'text-slate-200'],
                ['Episodes',  anime.episodes_count ?? 'TBA'],
                ['Duration',  anime.duration ? `${anime.duration} min` : 'Unknown'],
                ['Premiered', anime.premiered ? `${anime.premiered.season} ${anime.premiered.year}` : 'Unknown'],
                ['Studios',   anime.studios.join(', ') || 'Unknown'],
              ].map(([k, v, cls]) => (
                <div key={k as string}>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 block">{k}</span>
                  <span className={cls as string || 'text-slate-200'}>{v as string}</span>
                </div>
              ))}
            </div>

            {/* Synopsis */}
            <div className="mb-6">
              <AnimatePresence initial={false}>
                <motion.div animate={{ height: synopsisExpanded ? 'auto' : '80px' }} className="overflow-hidden">
                  <p className="text-white/65 text-sm leading-relaxed">{anime.synopsis}</p>
                </motion.div>
              </AnimatePresence>
              {anime.synopsis.length > 250 && (
                <button onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                  className="mt-1 text-indigo-400 text-sm flex items-center gap-1 hover:text-purple-400 transition-colors">
                  {synopsisExpanded ? <><ChevronUp className="w-3 h-3" />Less</> : <><ChevronDown className="w-3 h-3" />More</>}
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="border-b border-white/8 mb-6">
              <div className="flex">
                {([
                  ['episodes', `Episodes (${anime.episodes.length})`],
                  ['comments', 'Comments'],
                  ['trailer',  'Trailer'],
                  ['related',  'Related'],
                ] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-all ${
                      activeTab === id ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-white/40 hover:text-white'
                    }`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'episodes' && (
              <EpisodeList episodesBySeason={episodesBySeason} animeSlug={anime.slug} currentEpisode={null} />
            )}
            {activeTab === 'comments' && (
              <CommentSection animeId={anime._id.toString()} />
            )}
            {activeTab === 'trailer' && anime.trailer_url && (
              <div className="aspect-video rounded-xl overflow-hidden">
                <iframe src={anime.trailer_url.replace('watch?v=', 'embed/')} className="w-full h-full" allowFullScreen title="Trailer" />
              </div>
            )}
            {activeTab === 'related' && (
              <RecommendationGrid genres={anime.genres} excludeSlug={anime.slug} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
