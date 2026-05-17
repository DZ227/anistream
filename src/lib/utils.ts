import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`
  return String(views)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length).trimEnd() + '…'
}

export const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
  'Mecha', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports',
  'Supernatural', 'Thriller', 'Isekai', 'Shounen', 'Shoujo', 'Seinen', 'Josei',
]

export const SEASONS = ['Winter', 'Spring', 'Summer', 'Fall'] as const
export const TYPES   = ['TV', 'Movie', 'OVA', 'ONA', 'Special'] as const
export const STATUSES = ['ongoing', 'completed', 'upcoming'] as const
export const CURRENT_YEAR = new Date().getFullYear()
export const YEARS = Array.from({ length: 30 }, (_, i) => CURRENT_YEAR - i)

export function statusColor(status: string) {
  switch (status) {
    case 'ongoing':   return 'text-green-400'
    case 'completed': return 'text-blue-400'
    case 'upcoming':  return 'text-yellow-400'
    default:          return 'text-white/50'
  }
}
