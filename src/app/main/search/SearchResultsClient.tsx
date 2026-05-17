// src/app/(main)/search/SearchResultsClient.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import AnimeCard from '@/components/anime/AnimeCard'
import FilterSidebar from '@/components/anime/FilterSidebar'
import { Search, SlidersHorizontal } from 'lucide-react'

const GENRES  = ['Action','Adventure','Comedy','Drama','Fantasy','Horror','Mystery','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Thriller','Isekai','Mecha']
const TYPES   = ['TV','Movie','OVA','ONA','Special']
const STATUSES = ['Ongoing','Completed','Upcoming']

interface Filters {
  genre: string[];  type: string[];  status: string[];
  year: string;     season: string;  lang: string
}

export default function SearchResultsClient({ initialQuery }: { initialQuery: string }) {
  const router       = useRouter()
  const searchParams = useSearchParams()

  const [query,    setQuery]    = useState(initialQuery)
  const [results,  setResults]  = useState<any[]>([])
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(1)
  const [loading,  setLoading]  = useState(false)
  const [sort,     setSort]     = useState('relevance')
  const [filters,  setFilters]  = useState<Filters>({
    genre: [], type: [], status: [], year: '', season: '', lang: '',
  })

  const fetchResults = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({
      q:       query,
      page:    String(page),
      limit:   '30',
      sort,
      ...(filters.genre.length   ? { genre:   filters.genre.join(',')   } : {}),
      ...(filters.type.length    ? { type:     filters.type.join(',')    } : {}),
      ...(filters.status.length  ? { status:   filters.status.join(',')  } : {}),
      ...(filters.year           ? { year:     filters.year              } : {}),
    })
    const res  = await fetch(`/api/search?${params}`)
    const data = await res.json()
    setResults(data.data ?? [])
    setTotal(data.pagination?.total ?? 0)
    setLoading(false)
    // Update URL without reload
    router.replace(`/search?q=${encodeURIComponent(query)}`, { scroll: false })
  }, [query, page, sort, filters, router])

  useEffect(() => { fetchResults() }, [fetchResults])

  const totalPages = Math.ceil(total / 30)

  return (
    <div className="min-h-screen bg-bg">
      {/* Hero */}
      <div className="bg-gradient-to-b from-[#0a0d1a] to-bg px-4 py-10 text-center">
        <h1 className="font-display font-extrabold text-2xl md:text-3xl mb-2">
          Find Your Next Anime
        </h1>
        <p className="text-muted text-sm mb-6">Search across 12,400+ titles</p>

        <div className="max-w-xl mx-auto flex items-center gap-3 bg-bg2 border border-border rounded-xl px-4 py-3 focus-within:border-indigo-500 focus-within:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all">
          <Search className="w-4 h-4 text-indigo-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchResults()}
            placeholder="Search anime..."
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder:text-muted outline-none"
          />
        </div>

        {/* Genre quick filters */}
        <div className="flex gap-2 flex-wrap justify-center mt-4">
          {['Action', 'Romance', 'Isekai', 'Fantasy', 'Comedy', 'Sci-Fi', 'Sports', 'Horror'].map(g => (
            <button
              key={g}
              onClick={() => setFilters(f => ({
                ...f,
                genre: f.genre.includes(g) ? f.genre.filter(x => x !== g) : [...f.genre, g]
              }))}
              className={`px-3 py-1 rounded-full text-xs font-display font-semibold border transition-all ${
                filters.genre.includes(g)
                  ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                  : 'border-border text-muted hover:border-indigo-500/40 hover:text-indigo-400'
              }`}
            >{g}</button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-site mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted">
            <strong className="text-slate-200">{total.toLocaleString()} results</strong>
            {query && <> for "<span className="text-indigo-400">{query}</span>"</>}
          </p>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-muted" />
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="bg-bg3 border border-border rounded-lg px-3 py-1.5 text-sm text-slate-200 outline-none cursor-pointer"
            >
              <option value="relevance">Most Relevant</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="latest">Latest</option>
              <option value="az">A → Z</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
          {/* Filter sidebar */}
          <FilterSidebar
            genres={GENRES} types={TYPES} statuses={STATUSES}
            filters={filters}
            onChange={setFilters}
          />

          {/* Grid */}
          <div>
            {loading ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(148px,1fr))] gap-3">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[2/3] bg-bg3 rounded-xl mb-2" />
                    <div className="h-3 bg-bg3 rounded mb-1" />
                    <div className="h-3 bg-bg3 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(148px,1fr))] gap-3">
                  {results.map(anime => (
                    <AnimeCard key={anime._id} anime={anime} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        onClick={() => { setPage(p); window.scrollTo({ top: 0 }) }}
                        className={`w-9 h-9 rounded-lg text-sm font-display font-semibold border transition-all ${
                          p === page
                            ? 'bg-indigo-500 border-indigo-500 text-white'
                            : 'border-border text-muted hover:border-indigo-500/40 hover:text-indigo-400'
                        }`}
                      >{p}</button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}