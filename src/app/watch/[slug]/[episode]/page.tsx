import { notFound } from 'next/navigation'
import WatchClient  from './WatchClient'

async function getData(slug: string, episode: number) {
  const base = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
  try {
    const res = await fetch(`${base}/api/anime/slug?slug=${slug}`, { cache: 'no-store' })
    if (!res.ok) return null
    return (await res.json()).data ?? null
  } catch { return null }
}

export default async function WatchPage({
  params,
}: {
  params: { slug: string; episode: string }
}) {
  const episodeNumber = parseInt(params.episode, 10)
  if (isNaN(episodeNumber)) notFound()

  const anime = await getData(params.slug, episodeNumber)
  if (!anime) notFound()

  const episode = anime.episodes?.find(
    (e: { episode_number: number }) => e.episode_number === episodeNumber
  ) ?? null

  return <WatchClient anime={anime} episode={episode} episodeNumber={episodeNumber} />
}
