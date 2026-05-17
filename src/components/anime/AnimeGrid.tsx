import AnimeCard from './AnimeCard'
import type { IAnimeType } from '@/types'

interface AnimeGridProps {
  anime:    IAnimeType[]
  emptyMsg?: string
}

export function AnimeGrid({ anime, emptyMsg = 'No anime found.' }: AnimeGridProps) {
  if (anime.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-white/30">
        <div className="text-5xl mb-4">( ˘•ω•˘ )</div>
        <p>{emptyMsg}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {anime.map(a => <AnimeCard key={a._id} anime={a} />)}
    </div>
  )
}
