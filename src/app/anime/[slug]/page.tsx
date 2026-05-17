import { Metadata } from 'next'
import { notFound }  from 'next/navigation'
import AnimeDetailClient from './AnimeDetailClient'

async function getAnime(slug: string) {
  const base = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
  try {
    const res = await fetch(`${base}/api/anime/slug?slug=${slug}`, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    return (await res.json()).data ?? null
  } catch { return null }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const anime = await getAnime(params.slug)
  if (!anime) return { title: 'Not Found' }
  return {
    title:       `${anime.title.english} — Watch Online`,
    description: anime.synopsis.slice(0, 160),
    openGraph: {
      title:  anime.title.english,
      images: [{ url: anime.banner_url ?? anime.poster_url }],
    },
  }
}

export default async function AnimeDetailPage({ params }: { params: { slug: string } }) {
  const anime = await getAnime(params.slug)
  if (!anime) notFound()
  return <AnimeDetailClient anime={anime} />
}
