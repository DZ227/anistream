'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Plus, Check, Share2, Play, Star, ChevronDown, ChevronUp } from 'lucide-react'
import EpisodeList from '@/components/anime/EpisodeList'
import CommentSection from '@/components/anime/CommentSection'
import RecommendationGrid from '@/components/anime/RecommendationGrid'
import type { IAnime } from '@/models/Anime'
import type { IEpisode } from '@/models/Episode'

interface AnimeWithEpisodes extends IAnime {
  episodes: IEpisode[]
}

export default function AnimeDetailClient({ anime }: { anime: AnimeWithEpisodes }) {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState<'episodes' | 'comments' | 'trailer' | 'related'>('episodes')
  const [synopsisExpanded, setSynopsisExpanded] = useState(false)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [userRating, setUserRating] = useState(0)

  // Group episodes by season
  const episodesBySeason = anime.episodes.reduce<Record<number, IEpisode[]>>((acc, ep) => {
    const season = ep.season_number ?? 1
    if (!acc[season]) acc[season] = []
    acc[season].push(ep)
    return acc
  }, {})

  async function toggleWatchlist() {
    if (!session) return  // trigger login modal
    const method = inWatchlist ? 'DELETE' : 'POST'
    await fetch('/api/user/watchlist', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ anime_id: anime._id }),
    })
    setInWatchlist(!inWatchlist)
  }

  async function toggleFavorite() {
    if (!session) return
    const method = isFavorite ? 'DELETE' : 'POST'
    await fetch('/api/user/favorites', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ anime_id: anime._id }),
    })
    setIsFavorite(!isFavorite)
  }

  const firstEpisode = anime.episodes[0]

  return (
    <div className="min-h-screen bg-bg">

      {/* BANNER */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        {anime.banner_url && (
          <Image
            src={anime.banner_url}
            alt={anime.title.english}
            fill
            className="object-cover brightness-30"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-bg" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/50 to-transparent" />
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-site mx-auto px-4 -mt-48 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">

          {/* LEFT SIDEBAR */}
          <div className="flex md:flex-col gap-4 items-start">
            {/* Poster */}
            <div className="relative w-[150px] md:w-full aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 flex-shrink-0">
              <Image
                src={anime.poster_url}
                alt={anime.title.english}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 150px, 200px"
              />
            </div>

            {/* Score */}
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 w-full">
              <Star className="w-4 h-4 text-amber-400 fill-current" />
              <span className="text-amber-400 font-bold font-display text-lg">{anime.rating.toFixed(1)}</span>
              <span className="text-muted text-xs">{anime.rating_count.toLocaleString()} ratings</span>
            </div>

            {/* Rate it */}
            {session && (
              <div className="w-full">
                <p className="text-xs text-muted font-display mb-1">Your rating</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <button
                      key={n}
                      onClick={() => setUserRating(n)}
                      className={`text-lg transition-colors ${n <= userRating ? 'text-amber-400' : 'text-slate-700 hover:text-amber-400'}`}
                    >★</button>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col gap-2 w-full">
              {firstEpisode && (
                <Link
                  href={`/watch/${anime.slug}/${firstEpisode.episode_number}`}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-display font-semibold text-sm py-2.5 rounded-lg hover:opacity-90 transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Watch Now
                </Link>
              )}
              <button
                onClick={toggleWatchlist}
                className={`flex items-center justify-center gap-2 font-display font-semibold text-sm py-2.5 rounded-lg border transition-all ${
                  inWatchlist
                    ? 'border-green-500/40 text-green-400 bg-green-500/10'
                    : 'border-border text-muted hover:border-indigo-500 hover:text-indigo-400'
                }`}
              >
                {inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
              </button>
              <button
                onClick={toggleFavorite}
                className={`flex items-center justify-center gap-2 font-display font-semibold text-sm py-2.5 rounded-lg border transition-all ${
                  isFavorite
                    ? 'border-red-500/40 text-red-400 bg-red-500/10'
                    : 'border-border text-muted hover:border-red-500 hover:text-red-400'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Favorited' : 'Favorite'}
              </button>
              <button
                onClick={() => navigator.share?.({ title: anime.title.english, url: window.location.href })}
                className="flex items-center justify-center gap-2 border border-border text-muted font-display font-semibold text-sm py-2.5 rounded-lg hover:border-indigo-500 hover:text-indigo-400 transition-all"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>

          {/* MAIN INFO */}
          <div>
            {/* Title */}
            <h1 className="font-display font-extrabold text-3xl md:text-4xl leading-tight mb-1">
              {anime.title.english}
            </h1>
            {anime.title.japanese && (
              <p className="text-muted text-sm mb-4">{anime.title.japanese}</p>
            )}

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-5">
              {anime.genres.map(genre => (
                <Link
                  key={genre}
                  href={`/genres/${genre.toLowerCase()}`}
                  className="px-3 py-1 rounded-full text-xs font-display font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-colors"
                >
                  {genre}
                </Link>
              ))}
            </div>

            {/* Info table */}
            <div className="bg-bg3 border border-border rounded-xl p-4 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 mb-5">
              {[
                ['Type', anime.type],
                ['Status', anime.status, anime.status === 'Ongoing' ? 'text-green-400' : ''],
                ['Episodes', anime.episodes_count ?? 'Unknown'],
                ['Duration', anime.duration ? `${anime.duration} min` : 'Unknown'],
                ['Aired', anime.aired_from
                  ? new Date(anime.aired_from).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                  : 'TBA'],
                ['Premiered', anime.premiered
                  ? `${anime.premiered.season} ${anime.premiered.year}`
                  : 'Unknown'],
                ['Studios', anime.studios.join(', ') || 'Unknown'],
                ['Rating', anime.rating >= 8 ? 'R-17+' : 'PG-13'],
                ['Views', anime.view_count.toLocaleString()],
              ].map(([key, val, cls]) => (
                <div key={key as string} className="flex gap-2 items-baseline">
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider text-muted w-20 flex-shrink-0">
                    {key}
                  </span>
                  <span className={`text-sm ${cls || 'text-slate-200'}`}>{val as string}</span>
                </div>
              ))}
            </div>

            {/* Synopsis */}
            <div className="mb-6">
              <p className="text-[10px] font-display font-bold uppercase tracking-wider text-muted mb-2">Synopsis</p>
              <AnimatePresence initial={false}>
                <motion.div
                  animate={{ height: synopsisExpanded ? 'auto' : '96px' }}
                  className="overflow-hidden"
                >
                  <p className="text-slate-300 text-sm leading-relaxed">{anime.synopsis}</p>
                </motion.div>
              </AnimatePresence>
              {anime.synopsis.length > 280 && (
                <button
                  onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                  className="mt-2 text-indigo-400 text-sm font-display font-semibold flex items-center gap-1 hover:text-purple-400 transition-colors"
                >
                  {synopsisExpanded ? <><ChevronUp className="w-3 h-3" />Read less</> : <><ChevronDown className="w-3 h-3" />Read more</>}
                </button>
              )}
            </div>

            {/* TABS */}
            <div className="border-b border-border mb-6">
              <div className="flex gap-0">
                {([
                  ['episodes', `Episodes (${anime.episodes.length})`],
                  ['comments', 'Comments'],
                  ['trailer', 'Trailer'],
                  ['related', 'Related'],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`px-4 py-3 text-sm font-display font-semibold border-b-2 -mb-px transition-all ${
                      activeTab === id
                        ? 'border-indigo-500 text-indigo-400'
                        : 'border-transparent text-muted hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB CONTENT */}
            {activeTab === 'episodes' && (
              <EpisodeList
                episodesBySeason={episodesBySeason}
                animeSlug={anime.slug}
                currentEpisode={null}
              />
            )}
            {activeTab === 'comments' && (
              <CommentSection animeId={anime._id.toString()} />
            )}
            {activeTab === 'trailer' && anime.trailer_url && (
              <div className="aspect-video rounded-xl overflow-hidden">
                <iframe
                  src={anime.trailer_url.replace('watch?v=', 'embed/')}
                  className="w-full h-full"
                  allowFullScreen
                  title={`${anime.title.english} trailer`}
                />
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