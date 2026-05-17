import { notFound } from 'next/navigation'
import WatchClient from './WatchClient'

async function getWatchData(slug: string, episode: string) {
  const base = process.env.NEXTAUTH_URL
  const [animeRes, epRes] = await Promise.all([
    fetch(`${base}/api/anime/${slug}`, { next: { revalidate: 3600 } }),
    fetch(`${base}/api/episodes?anime_id_slug=${slug}&ep=${episode}`),
  ])
  if (!animeRes.ok) return null
  const anime  = (await animeRes.json()).data
  const epData = epRes.ok ? (await epRes.json()).data : null
  return { anime, episode: epData }
}

export default async function WatchPage({ params }: { params: { slug: string; episode: string } }) {
  const data = await getWatchData(params.slug, params.episode)
  if (!data) notFound()

  return <WatchClient anime={data.anime} episode={data.episode} episodeNumber={Number(params.episode)} />
}