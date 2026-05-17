'use client'
import { GENRES, TYPES, STATUSES, SEASONS, YEARS } from '@/lib/utils'
import type { AnimeFilters } from '@/types'
import { Button } from '@/components/ui/Button'

interface FilterSidebarProps {
  filters:   AnimeFilters
  onChange:  (f: Partial<AnimeFilters>) => void
  onReset:   () => void
}

function Select({ label, value, options, onChange }: {
  label: string
  value?: string | number
  options: { label: string; value: string | number }[]
  onChange: (v: string) => void
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-white/50 uppercase tracking-wider mb-2">{label}</label>
      <select
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none focus:border-indigo-500 transition-colors"
      >
        <option value="">All</option>
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function FilterSidebar({ filters, onChange, onReset }: FilterSidebarProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Filters</h3>
        <button onClick={onReset} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Reset</button>
      </div>

      <Select
        label="Status"
        value={filters.status}
        options={STATUSES.map(s => ({ label: s.charAt(0).toUpperCase() + s.slice(1), value: s }))}
        onChange={v => onChange({ status: v || undefined })}
      />

      <Select
        label="Type"
        value={filters.type}
        options={TYPES.map(t => ({ label: t, value: t }))}
        onChange={v => onChange({ type: v || undefined })}
      />

      <Select
        label="Season"
        value={filters.season}
        options={SEASONS.map(s => ({ label: s, value: s }))}
        onChange={v => onChange({ season: v || undefined })}
      />

      <Select
        label="Year"
        value={filters.year}
        options={YEARS.map(y => ({ label: String(y), value: y }))}
        onChange={v => onChange({ year: v ? Number(v) : undefined })}
      />

      <div>
        <label className="block text-xs font-medium text-white/50 uppercase tracking-wider mb-2">Genre</label>
        <div className="flex flex-wrap gap-1.5">
          {GENRES.map(g => (
            <button
              key={g}
              onClick={() => onChange({ genre: filters.genre === g ? undefined : g })}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                filters.genre === g
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <Select
        label="Sort by"
        value={filters.sort}
        options={[
          { label: 'Newest',  value: 'newest'  },
          { label: 'Oldest',  value: 'oldest'  },
          { label: 'Rating',  value: 'rating'  },
          { label: 'Popular', value: 'popular' },
          { label: 'Title',   value: 'title'   },
        ]}
        onChange={v => onChange({ sort: (v || 'newest') as AnimeFilters['sort'] })}
      />
    </div>
  )
}
