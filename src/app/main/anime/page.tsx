'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { AnimeGrid }    from '@/components/anime/AnimeGrid'
import { FilterSidebar } from '@/components/anime/FilterSidebar'
import { Sidebar }       from '@/components/layout/Sidebar'
import { SlidersHorizontal } from 'lucide-react'
import type { AnimeFilters, PaginatedResponse, IAnimeType } from '@/types'

const LIMIT = 24

export default function AnimePage() {
  const router       = useRouter()
  const searchParams = useSearchParams()

  const [filters,   setFilters]   = useState<AnimeFilters>({
    status: searchParams.get('status') ?? undefined,
    sort:   (searchParams.get('sort') ?? 'newest') as AnimeFilters['sort'],
    search: searchParams.get('search') ?? undefined,
    page:   1,
    limit:  LIMIT,
  })
  const [data,      setData]      = useState<IAnimeType[]>([])
  const [total,     setTotal]     = useState(0)
  const [loading,   setLoading]   = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.genre)   params.set('genre',   filters.genre)
    if (filters.status)  params.set('status',  filters.status)
    if (filters.type)    params.set('type',     filters.type)
    if (filters.year)    params.set('year',     String(filters.year))
    if (filters.season)  params.set('season',   filters.season)
    if (filters.search)  params.set('search',   filters.search)
    if (filters.sort)    params.set('sort',     filters.sort)
    params.set('page',   String(filters.page ?? 1))
    params.set('limit',  String(LIMIT))

    try {
      const res = await fetch(`/api/anime?${params}`)
      const json: { data: IAnimeType[]; total: number } = await res.json()
      setData(json.data ?? [])
      setTotal(json.total ?? 0)
    } catch {}
    setLoading(false)
  }, [filters])

  useEffect(() => { fetchData() }, [fetchData])

  const totalPages = Math.ceil(total / LIMIT)

  function updateFilters(patch: Partial<AnimeFilters>) {
    setFilters(f => ({ ...f, ...patch, page: 1 }))
  }

  function resetFilters() {
    setFilters({ sort: 'newest', page: 1, limit: LIMIT })
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl">Browse Anime</h1>
        <button onClick={() => setSidebarOpen(v => !v)}
          className="flex items-center gap-2 px-3 py-2 border border-white/10 rounded-lg text-sm text-white/60 hover:text-white hover:border-white/20 transition-colors md:hidden">
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'block' : 'hidden'} md:block`}>
          <Sidebar>
            <FilterSidebar filters={filters} onChange={updateFilters} onReset={resetFilters} />
          </Sidebar>
        </div>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: LIMIT }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-white/10 rounded-xl mb-2" />
                  <div className="h-3 bg-white/10 rounded mb-1" />
                  <div className="h-3 bg-white/10 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <AnimeGrid anime={data} />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: Math.min(totalPages, 9) }, (_, i) => i + 1).map(p => (
                <button key={p}
                  onClick={() => { setFilters(f => ({ ...f, page: p })); window.scrollTo({ top: 0 }) }}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold border transition-all ${
                    p === (filters.page ?? 1)
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'border-white/10 text-white/50 hover:border-white/20 hover:text-white'
                  }`}
                >{p}</button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
