'use client'
import { cn, GENRES } from '@/lib/utils'

interface GenrePillsProps {
  selected?: string[]
  onChange?: (genres: string[]) => void
  className?: string
}

export function GenrePills({ selected = [], onChange, className }: GenrePillsProps) {
  const toggle = (genre: string) => {
    if (!onChange) return
    onChange(selected.includes(genre)
      ? selected.filter(g => g !== genre)
      : [...selected, genre])
  }

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {GENRES.map(genre => (
        <button
          key={genre}
          type="button"
          onClick={() => toggle(genre)}
          className={cn(
            'px-3 py-1 rounded-full text-xs font-medium transition-all border',
            selected.includes(genre)
              ? 'bg-indigo-600 border-indigo-500 text-white'
              : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white',
          )}
        >
          {genre}
        </button>
      ))}
    </div>
  )
}
