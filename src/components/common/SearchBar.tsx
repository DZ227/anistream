'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Search, X, Clock, TrendingUp } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'

interface SearchResult {
  _id: string
  slug: string
  title: { english: string }
  poster_url: string
  type: string
  status: string
  rating: number
  genres: string[]
}

const HISTORY_KEY = 'anistream_search_history'
const MAX_HISTORY  = 8

export default function SearchBar() {
  const router  = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapRef  = useRef<HTMLDivElement>(null)

  const [query,       setQuery]       = useState('')
  const [results,     setResults]     = useState<SearchResult[]>([])
  const [isOpen,      setIsOpen]      = useState(false)
  const [isLoading,   setIsLoading]   = useState(false)
  const [history,     setHistory]     = useState<string[]>([])
  const [focusedIdx,  setFocusedIdx]  = useState(-1)

  const debouncedQuery = useDebounce(query, 300)

  // Load search history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(HISTORY_KEY)
    if (stored) setHistory(JSON.parse(stored))
  }, [])

  // Fetch autocomplete results
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([])
      return
    }
    setIsLoading(true)
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&limit=6`)
      .then(r => r.json())
      .then(data => { setResults(data.data ?? []); setIsLoading(false) })
      .catch(() => setIsLoading(false))
  }, [debouncedQuery])

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function saveHistory(term: string) {
    const updated = [term, ...history.filter(h => h !== term)].slice(0, MAX_HISTORY)
    setHistory(updated)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
  }

  function removeHistory(term: string, e: React.MouseEvent) {
    e.stopPropagation()
    const updated = history.filter(h => h !== term)
    setHistory(updated)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
  }

  function clearHistory() {
    setHistory([])
    localStorage.removeItem(HISTORY_KEY)
  }

  function submitSearch(term: string) {
    if (!term.trim()) return
    saveHistory(term.trim())
    setIsOpen(false)
    setQuery(term)
    router.push(`/search?q=${encodeURIComponent(term.trim())}`)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    const total = results.length
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusedIdx(i => Math.min(i + 1, total - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setFocusedIdx(i => Math.max(i - 1, 0)) }
    if (e.key === 'Escape')    { setIsOpen(false); setFocusedIdx(-1) }
    if (e.key === 'Enter') {
      if (focusedIdx >= 0 && results[focusedIdx]) {
        router.push(`/anime/${results[focusedIdx].slug}`)
        setIsOpen(false)
      } else {
        submitSearch(query)
      }
    }
  }

  const showDropdown = isOpen && (query.length >= 2 || (!query && history.length > 0))

  return (
    <div ref={wrapRef} className="relative w-full max-w-sm">
      {/* Input */}
      <div className={`flex items-center gap-2 bg-bg3 border rounded-xl px-3 py-2 transition-all ${
        isOpen ? 'border-indigo-500 shadow-[0_0_0_3px_rgba(99,102,241,0.15)]' : 'border-border'
      }`}>
        {isLoading
          ? <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          : <Search className="w-4 h-4 text-muted flex-shrink-0" />
        }
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder="Search anime..."
          onChange={e => { setQuery(e.target.value); setIsOpen(true); setFocusedIdx(-1) }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-sm text-slate-200 placeholder:text-muted outline-none"
        />
        {query && (
          <button onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus() }}>
            <X className="w-3.5 h-3.5 text-muted hover:text-slate-200 transition-colors" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-bg2 border border-border rounded-xl overflow-hidden shadow-2xl z-50">

          {/* Anime results */}
          {results.length > 0 && (
            <>
              <div className="px-3 py-2 text-[10px] font-display font-bold uppercase tracking-wider text-muted">
                Anime
              </div>
              {results.map((r, i) => (
                <Link
                  key={r._id}
                  href={`/anime/${r.slug}`}
                  onClick={() => { saveHistory(r.title.english); setIsOpen(false) }}
                  className={`flex items-center gap-3 px-3 py-2 transition-colors ${
                    i === focusedIdx ? 'bg-indigo-500/10' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="relative w-9 h-12 rounded flex-shrink-0 bg-bg3 overflow-hidden">
                    <Image src={r.poster_url} alt="" fill className="object-cover" sizes="36px" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-display font-semibold truncate">
                      {r.title.english}
                    </p>
                    <p className="text-xs text-muted">
                      {r.type} · {r.status} · ★ {r.rating.toFixed(1)}
                    </p>
                  </div>
                  <span className="text-[10px] font-display font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400">
                    {r.genres[0]}
                  </span>
                </Link>
              ))}
              <button
                onClick={() => submitSearch(query)}
                className="w-full px-3 py-2 text-center text-xs font-display font-semibold text-indigo-400 border-t border-border hover:bg-white/5 transition-colors"
              >
                See all results for "{query}" →
              </button>
            </>
          )}

          {/* No results */}
          {query.length >= 2 && results.length === 0 && !isLoading && (
            <div className="px-3 py-4 text-center text-sm text-muted">
              No results found for "{query}"
            </div>
          )}

          {/* Search history */}
          {!query && history.length > 0 && (
            <>
              <div className="px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] font-display font-bold uppercase tracking-wider text-muted">
                  Recent
                </span>
                <button onClick={clearHistory} className="text-[10px] text-indigo-400 font-display font-semibold">
                  Clear
                </button>
              </div>
              {history.map(term => (
                <div
                  key={term}
                  onClick={() => submitSearch(term)}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5 text-muted" />
                  <span className="flex-1 text-sm text-slate-300">{term}</span>
                  <button onClick={e => removeHistory(term, e)} className="text-muted hover:text-slate-200">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}