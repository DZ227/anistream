'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, SkipForward } from 'lucide-react'
import VideoPlayer from '@/components/player/VideoPlayer'
import ServerSelector from '@/components/player/ServerSelector'
import EpisodeSidebar from '@/components/player/EpisodeSidebar'
import type { IAnime } from '@/models/Anime'
import type { IEpisode, IVideoSource } from '@/models/Episode'

interface AnimeWithEpisodes extends IAnime { episodes: IEpisode[] }

interface Props {
  anime: AnimeWithEpisodes
  episode: IEpisode | null
  episodeNumber: number
}

export default function WatchClient({ anime, episode, episodeNumber }: Props) {
  const router = useRouter()
  const [selectedServer, setSelectedServer] = useState<IVideoSource | null>(
    episode?.video_sources?.[0] ?? null
  )
  const [showSkipIntro, setShowSkipIntro] = useState(false)
  const [autoplayCountdown, setAutoplayCountdown] = useState<number | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const sortedEpisodes = [...anime.episodes].sort((a, b) => a.episode_number - b.episode_number)
  const currentIdx  = sortedEpisodes.findIndex(e => e.episode_number === episodeNumber)
  const prevEpisode = sortedEpisodes[currentIdx - 1] ?? null
  const nextEpisode = sortedEpisodes[currentIdx + 1] ?? null

  // Show skip intro button at 10 seconds
  const handleTimeUpdate = useCallback((currentTime: number, duration: number) => {
    setShowSkipIntro(currentTime >= 10 && currentTime <= 90)

    // Trigger autoplay when 30 seconds remain
    const remaining = duration - currentTime
    if (remaining <= 30 && remaining > 0 && nextEpisode && autoplayCountdown === null) {
      setAutoplayCountdown(5)
    }
  }, [nextEpisode, autoplayCountdown])

  // Autoplay countdown
  useEffect(() => {
    if (autoplayCountdown === null) return
    if (autoplayCountdown <= 0) {
      router.push(`/watch/${anime.slug}/${nextEpisode!.episode_number}`)
      return
    }
    countdownRef.current = setInterval(() => {
      setAutoplayCountdown(c => (c ?? 1) - 1)
    }, 1000)
    return () => { if (countdownRef.current) clearInterval(countdownRef.current) }
  }, [autoplayCountdown, nextEpisode, anime.slug, router])

  function cancelAutoplay() {
    if (countdownRef.current) clearInterval(countdownRef.current)
    setAutoplayCountdown(null)
  }

  // Save watch progress
  async function saveProgress(progress: number, completed: boolean) {
    if (!episode) return
    await fetch('/api/user/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anime_id: anime._id,
        episode_id: episode._id,
        progress,
        completed,
      }),
    })
  }

  return (
    <div className="min-h-screen bg-bg">

      {/* BREADCRUMB */}
      <div className="bg-bg2 border-b border-border px-4 py-2.5 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-indigo-400">Home</Link>
        <span>/</span>
        <Link href="/anime" className="hover:text-indigo-400">Anime</Link>
        <span>/</span>
        <Link href={`/anime/${anime.slug}`} className="hover:text-indigo-400 text-slate-300">
          {anime.title.english}
        </Link>
        <span>/</span>
        <span>Episode {episodeNumber}</span>
      </div>

      {/* MAIN GRID */}
      <div className="flex flex-col lg:flex-row" style={{ minHeight: 'calc(100vh - 100px)' }}>

        {/* VIDEO AREA */}
        <div className="flex-1 p-4">

          {/* Player */}
          <div className="relative rounded-xl overflow-hidden bg-black mb-4">
            {selectedServer ? (
              <VideoPlayer
                src={selectedServer.url}
                type={selectedServer.type}
                poster={episode?.thumbnail_url}
                onTimeUpdate={handleTimeUpdate}
                onProgress={(p, done) => saveProgress(p, done)}
              />
            ) : (
              <div className="aspect-video flex items-center justify-center text-muted">
                <p>No video source available</p>
              </div>
            )}

            {/* Skip Intro button */}
            {showSkipIntro && (
              <button
                onClick={() => setShowSkipIntro(false)}
                className="absolute top-4 right-4 bg-indigo-600/90 backdrop-blur text-white text-xs font-display font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 hover:bg-indigo-600 transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5" />
                Skip Intro
              </button>
            )}
          </div>

          {/* Episode navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => prevEpisode && router.push(`/watch/${anime.slug}/${prevEpisode.episode_number}`)}
              disabled={!prevEpisode}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-sm font-display font-semibold text-muted hover:border-indigo-500 hover:text-indigo-400 transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" />
              Ep {prevEpisode?.episode_number}
            </button>

            <span className="text-sm font-display font-semibold text-muted">
              Episode {episodeNumber}
              {episode?.title && ` — "${episode.title}"`}
            </span>

            <button
              onClick={() => nextEpisode && router.push(`/watch/${anime.slug}/${nextEpisode.episode_number}`)}
              disabled={!nextEpisode}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-display font-semibold hover:opacity-90 transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              Ep {nextEpisode?.episode_number}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Autoplay countdown */}
          {autoplayCountdown !== null && nextEpisode && (
            <div className="bg-bg3 border border-border rounded-xl p-4 flex items-center gap-4 mb-4">
              <div className="relative w-12 h-12 flex-shrink-0">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="var(--border)" strokeWidth="3" />
                  <circle
                    cx="24" cy="24" r="20" fill="none" stroke="#6366f1" strokeWidth="3"
                    strokeDasharray="125.6"
                    strokeDashoffset={125.6 * (1 - autoplayCountdown / 5)}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-display font-bold text-indigo-400">
                  {autoplayCountdown}
                </span>
              </div>
              <div className="flex-1">
                <p className="font-display font-semibold text-sm">
                  Next: Episode {nextEpisode.episode_number}
                  {nextEpisode.title && ` — "${nextEpisode.title}"`}
                </p>
                <p className="text-xs text-muted">Playing in {autoplayCountdown}s</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => router.push(`/watch/${anime.slug}/${nextEpisode.episode_number}`)}
                  className="px-3 py-1.5 bg-indigo-500 text-white text-xs font-display font-semibold rounded-lg"
                >
                  Play Now
                </button>
                <button
                  onClick={cancelAutoplay}
                  className="px-3 py-1.5 border border-border text-muted text-xs font-display font-semibold rounded-lg hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Server & Quality selector */}
          {episode && (
            <ServerSelector
              sources={episode.video_sources}
              selected={selectedServer}
              onSelect={setSelectedServer}
            />
          )}
        </div>

        {/* EPISODE SIDEBAR */}
        <EpisodeSidebar
          episodes={sortedEpisodes}
          animeSlug={anime.slug}
          currentEpisodeNumber={episodeNumber}
          animeTitle={anime.title.english}
        />
      </div>
    </div>
  )
}