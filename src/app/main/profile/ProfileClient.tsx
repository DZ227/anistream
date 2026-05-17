// src/app/(main)/profile/ProfileClient.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { BarChart2, Clock, Heart, Bell, Settings, LogOut, List, Play } from 'lucide-react'

type Tab = 'overview' | 'history' | 'watchlist' | 'favorites' | 'notifications' | 'settings'

export default function ProfileClient({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [watchHistory, setWatchHistory] = useState<any[]>([])

  const navItems: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview',      label: 'Overview',       icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'history',       label: 'Watch History',  icon: <Clock className="w-4 h-4" /> },
    { id: 'watchlist',     label: 'My Watchlist',   icon: <List className="w-4 h-4" /> },
    { id: 'favorites',     label: 'Favorites',      icon: <Heart className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications',  icon: <Bell className="w-4 h-4" />, badge: 3 },
    { id: 'settings',      label: 'Settings',       icon: <Settings className="w-4 h-4" /> },
  ]

  return (
    <div className="min-h-screen bg-bg flex">

      {/* Sidebar */}
      <aside className="w-60 bg-bg2 border-r border-border flex flex-col hidden md:flex">
        {/* User card */}
        <div className="p-5 border-b border-border">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 mb-3 flex items-center justify-center">
            {user.profile_picture
              ? <Image src={user.profile_picture} alt="" fill className="object-cover" />
              : <span className="font-display font-black text-2xl text-white">
                  {user.username[0].toUpperCase()}
                </span>
            }
          </div>
          <p className="font-display font-bold">{user.username}</p>
          <span className="inline-block mt-1 text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 uppercase tracking-wider">
            {user.role}
          </span>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {[
              ['Watched', user.watch_history?.length ?? 0],
              ['List', user.watchlist?.length ?? 0],
              ['Favs', user.favorites?.length ?? 0],
            ].map(([label, val]) => (
              <div key={label as string} className="text-center">
                <p className="font-display font-bold text-sm">{val}</p>
                <p className="text-[10px] text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium border-l-2 transition-all ${
                activeTab === item.id
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-500/8'
                  : 'border-transparent text-muted hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {item.icon}
              {item.label}
              {item.badge && (
                <span className="ml-auto text-[10px] bg-indigo-500 text-white rounded-full px-1.5 py-0.5 font-display font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors font-display font-semibold"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 overflow-y-auto">

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div>
            <h1 className="font-display font-bold text-xl mb-6">Overview</h1>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {[
                { label: 'Episodes Watched', val: user.watch_history?.length ?? 0 },
                { label: 'In Watchlist',     val: user.watchlist?.length ?? 0 },
                { label: 'Hours Watched',    val: '—' },
                { label: 'Avg Rating',       val: '—' },
              ].map(s => (
                <div key={s.label} className="bg-bg3 border border-border rounded-xl p-4 text-center">
                  <p className="font-display font-extrabold text-2xl bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    {s.val}
                  </p>
                  <p className="text-[11px] text-muted mt-1 uppercase tracking-wider">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Continue watching */}
            <h2 className="font-display font-bold text-sm mb-4">Continue Watching</h2>
            {user.watch_history?.slice(0, 5).length > 0 ? (
              <div className="space-y-2">
                {user.watch_history.slice(0, 5).map((h: any) => (
                  <Link key={h.episode_id} href={`/watch/${h.anime_id}`}
                    className="flex items-center gap-3 bg-bg3 border border-border rounded-xl p-3 hover:border-indigo-500/30 transition-all"
                  >
                    <div className="w-20 h-12 bg-bg2 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <Play className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-display font-semibold text-sm">Episode continued</p>
                      <div className="h-1 bg-border rounded-full mt-2">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(h.progress / 1440) * 100}%` }} />
                      </div>
                    </div>
                    <button className="px-3 py-1.5 bg-indigo-500 text-white text-xs font-display font-semibold rounded-lg flex-shrink-0">
                      Resume
                    </button>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted py-8 border border-border rounded-xl">
                <Play className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p>No watch history yet</p>
                <Link href="/anime" className="text-indigo-400 text-sm font-display font-semibold mt-1 inline-block">
                  Browse anime →
                </Link>
              </div>
            )}
          </div>
        )}

        {/* WATCHLIST TAB */}
        {activeTab === 'watchlist' && (
          <div>
            <h1 className="font-display font-bold text-xl mb-6">
              My Watchlist <span className="text-muted text-base font-sans font-normal">({user.watchlist?.length})</span>
            </h1>
            {user.watchlist?.length > 0 ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
                {user.watchlist.map((anime: any) => (
                  <div key={anime._id} className="group relative cursor-pointer">
                    <div className="aspect-[2/3] rounded-xl overflow-hidden bg-bg3 relative mb-2">
                      {anime.poster_url && (
                        <Image src={anime.poster_url} alt={anime.title.english} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="130px" />
                      )}
                    </div>
                    <p className="font-display font-semibold text-xs leading-snug line-clamp-2">
                      {anime.title.english}
                    </p>
                    <p className="text-[10px] text-muted mt-0.5">{anime.type} · {anime.status}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted py-12 border border-border rounded-xl">
                <List className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p>Your watchlist is empty</p>
              </div>
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <SettingsPanel user={user} />
        )}
      </main>
    </div>
  )
}

function SettingsPanel({ user }: { user: any }) {
  const [saved, setSaved] = useState(false)

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: form.get('username'),
        bio:      form.get('bio'),
      }),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h1 className="font-display font-bold text-xl mb-6">Profile Settings</h1>
      <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        {[
          { name: 'username', label: 'Username', default: user.username, type: 'text' },
          { name: 'email',    label: 'Email',    default: user.email,    type: 'email', disabled: true },
        ].map(f => (
          <div key={f.name}>
            <label className="block text-[10px] font-display font-bold uppercase tracking-wider text-muted mb-1.5">{f.label}</label>
            <input
              name={f.name} type={f.type} defaultValue={f.default} disabled={f.disabled}
              className="w-full bg-bg3 border border-border rounded-lg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
            />
          </div>
        ))}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-display font-bold uppercase tracking-wider text-muted mb-1.5">Bio</label>
          <textarea
            name="bio" defaultValue={user.bio} rows={3}
            className="w-full bg-bg3 border border-border rounded-lg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-500 transition-colors resize-none"
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-display font-bold text-sm rounded-lg hover:opacity-90 transition-all">
            Save Changes
          </button>
          {saved && <span className="text-green-400 text-sm font-display font-semibold">✓ Saved!</span>}
        </div>
      </form>
    </div>
  )
}