import { AnimeGrid } from '@/components/anime/AnimeGrid'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Ongoing Anime' }

async function getOngoing() {
  const base = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
  try {
    const res = await fetch(`${base}/api/anime?status=Ongoing&sort=popular&limit=48`, {
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    return (await res.json()).data ?? []
  } catch { return [] }
}

export default async function OngoingPage() {
  const anime = await getOngoing()
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl">Currently Airing</h1>
        <p className="text-white/40 text-sm mt-1">{anime.length} ongoing series</p>
      </div>
      <AnimeGrid anime={anime} emptyMsg="No ongoing anime at the moment." />
    </div>
  )
}
