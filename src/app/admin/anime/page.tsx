'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Search, Pencil, Trash2, ChevronLeft } from 'lucide-react'
import type { IAnimeType } from '@/types'

export default function AdminAnimePage() {
  const [anime,   setAnime]   = useState<IAnimeType[]>([])
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(true)
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const params = new URLSearchParams({ page: String(page), limit: '20' })
      if (search) params.set('search', search)
      const res  = await fetch(`/api/anime?${params}`)
      const json = await res.json()
      setAnime(json.data ?? [])
      setTotal(json.total ?? 0)
      setLoading(false)
    }
    load()
  }, [search, page])

  async function deleteAnime(slug: string) {
    if (!confirm('Delete this anime and all its episodes?')) return
    await fetch(`/api/anime/slug?slug=${slug}`, { method: 'DELETE' })
    setAnime(prev => prev.filter(a => a.slug !== slug))
    setTotal(t => t - 1)
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin" className="text-white/40 hover:text-white transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display font-bold text-2xl flex-1">Anime Library</h1>
        <Link href="/admin/anime/new"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors">
          <Plus className="w-4 h-4" />
          Add Anime
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search anime..."
          className="w-full bg-[#111827] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      <p className="text-sm text-white/40 mb-4">{total} anime total</p>

      {/* Table */}
      <div className="bg-[#111827] border border-white/8 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-xs uppercase tracking-wider text-white/40">
                <th className="px-4 py-3 text-left">Anime</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Rating</th>
                <th className="px-4 py-3 text-right">Views</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-white/10 rounded w-48" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/10 rounded w-16" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/10 rounded w-20" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/10 rounded w-10 ml-auto" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/10 rounded w-12 ml-auto" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-white/10 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : anime.map(a => (
                <tr key={a.slug} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-11 rounded-lg overflow-hidden flex-shrink-0">
                        <Image src={a.poster_url} alt={a.title.english} fill className="object-cover" sizes="32px" />
                      </div>
                      <div>
                        <p className="font-medium truncate max-w-[200px]">{a.title.english}</p>
                        <p className="text-xs text-white/40">{a.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/60">{a.type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      a.status === 'Ongoing' ? 'bg-green-500/10 text-green-400'
                        : a.status === 'Completed' ? 'bg-blue-500/10 text-blue-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}>{a.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-white/60">{a.rating.toFixed(1)}</td>
                  <td className="px-4 py-3 text-right text-white/60">{a.view_count?.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/anime/${a.slug}`}
                        className="p-1.5 rounded-lg hover:bg-indigo-500/10 text-white/40 hover:text-indigo-400 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => deleteAnime(a.slug)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {total > 20 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: Math.ceil(total / 20) }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-semibold border transition-all ${
                p === page ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-white/10 text-white/50 hover:text-white'
              }`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  )
}
