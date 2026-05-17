'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Users, Film, PlayCircle, MessageSquare, TrendingUp, Shield } from 'lucide-react'
import type { IAnimeType } from '@/types'

interface Stats {
  totalAnime:      number
  totalUsers:      number
  totalEpisodes:   number
  flaggedComments: number
}

interface RecentUser {
  _id:           string
  username:      string
  email:         string
  role:          string
  created_at:    string
  watch_history: unknown[]
}

interface Props {
  stats:       Stats
  recentAnime: IAnimeType[]
  recentUsers: RecentUser[]
}

const statCards = [
  { label: 'Total Anime',   key: 'totalAnime'      as const, icon: Film,          color: 'indigo' },
  { label: 'Total Users',   key: 'totalUsers'      as const, icon: Users,         color: 'violet' },
  { label: 'Episodes',      key: 'totalEpisodes'   as const, icon: PlayCircle,    color: 'purple' },
  { label: 'Flagged',       key: 'flaggedComments' as const, icon: MessageSquare, color: 'red'    },
]

export default function AdminDashboard({ stats, recentAnime, recentUsers }: Props) {
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-400" />
            Admin Dashboard
          </h1>
          <p className="text-white/40 text-sm mt-1">Manage your AniStream platform</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/anime"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
            Manage Anime
          </Link>
          <Link href="/admin/users"
            className="px-4 py-2 border border-white/10 text-white/60 hover:text-white text-sm font-semibold rounded-xl transition-colors">
            Manage Users
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(card => {
          const Icon = card.icon
          return (
            <div key={card.key} className="bg-[#111827] border border-white/8 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/40">{card.label}</span>
                <Icon className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-3xl font-display font-bold">{stats[card.key].toLocaleString()}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent anime */}
        <div className="bg-[#111827] border border-white/8 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
            <h2 className="font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Recently Added
            </h2>
            <Link href="/admin/anime" className="text-xs text-indigo-400 hover:text-indigo-300">View all</Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentAnime.slice(0, 8).map(anime => (
              <div key={anime.slug} className="flex items-center gap-3 px-5 py-3">
                <div className="relative w-9 h-12 rounded-lg overflow-hidden flex-shrink-0">
                  <Image src={anime.poster_url} alt={anime.title.english} fill className="object-cover" sizes="36px" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{anime.title.english}</p>
                  <p className="text-xs text-white/40">{anime.type} · {anime.status}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  anime.status === 'Ongoing' ? 'bg-green-500/10 text-green-400'
                    : anime.status === 'Completed' ? 'bg-blue-500/10 text-blue-400'
                    : 'bg-amber-500/10 text-amber-400'
                }`}>{anime.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent users */}
        <div className="bg-[#111827] border border-white/8 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
            <h2 className="font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-400" />
              New Users
            </h2>
            <Link href="/admin/users" className="text-xs text-indigo-400 hover:text-indigo-300">View all</Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentUsers.slice(0, 8).map(user => (
              <div key={user._id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {user.username[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.username}</p>
                  <p className="text-xs text-white/40 truncate">{user.email}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  user.role === 'admin' ? 'bg-red-500/10 text-red-400' : 'bg-white/5 text-white/40'
                }`}>{user.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
