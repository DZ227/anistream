'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { IAnimeType } from '@/types'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

interface ScheduleEntry {
  day: string
  anime: IAnimeType[]
}

export default function ScheduleClient({ schedule }: { schedule: ScheduleEntry[] }) {
  const today = DAYS[new Date().getDay()]
  const [activeDay, setActiveDay] = useState(today)

  const scheduleMap: Record<string, IAnimeType[]> = {}
  schedule.forEach(entry => { scheduleMap[entry.day] = entry.anime ?? [] })

  const current = scheduleMap[activeDay] ?? []

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl">Weekly Schedule</h1>
        <p className="text-white/40 text-sm mt-1">Airing times are approximate</p>
      </div>

      {/* Day tabs */}
      <div className="flex gap-1 mb-8 bg-[#111827] border border-white/8 rounded-xl p-1 overflow-x-auto">
        {DAYS.map(day => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`flex-1 min-w-[80px] py-2 px-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
              activeDay === day
                ? 'bg-indigo-600 text-white shadow'
                : day === today
                  ? 'text-indigo-400 hover:bg-white/5'
                  : 'text-white/40 hover:bg-white/5 hover:text-white'
            }`}
          >
            {day.slice(0, 3)}
            {day === today && <span className="ml-1 text-[10px] opacity-70">today</span>}
          </button>
        ))}
      </div>

      {/* Anime list */}
      {current.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <p className="text-4xl mb-3">📅</p>
          <p>No anime scheduled for {activeDay}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {current.map(anime => (
            <Link
              key={anime.slug}
              href={`/anime/${anime.slug}`}
              className="flex gap-3 bg-[#111827] border border-white/8 rounded-xl p-3 hover:border-indigo-500/40 transition-all group"
            >
              <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  src={anime.poster_url}
                  alt={anime.title.english}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="64px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate group-hover:text-indigo-400 transition-colors">
                  {anime.title.english}
                </h3>
                <p className="text-xs text-white/40 mt-1">{anime.type}</p>
                {anime.episodes_count && (
                  <p className="text-xs text-white/30 mt-0.5">{anime.episodes_count} eps</p>
                )}
                <div className="mt-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-green-400 bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    Airing
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
