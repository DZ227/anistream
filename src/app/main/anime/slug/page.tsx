import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AnimeDetailClient from './AnimeDetailClient'

// Fetch anime on the server for SEO
async function getAnime(slug: string) {
  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/anime/${slug}`, {
    next: { revalidate: 3600 },  // ISR — revalidate every hour
  })
  if (!res.ok) return null
  const data = await res.json()
  return data.data
}

// Dynamic metadata for SEO
export async function generateMetadata(
  { params }: { params: { slug: string } }
): Promise<Metadata> {
  const anime = await getAnime(params.slug)
  if (!anime) return { title: 'Anime Not Found' }
  return {
    title: `${anime.title.english} — Watch Online | AniStream`,
    description: anime.synopsis.slice(0, 160),
    openGraph: {
      title: anime.title.english,
      description: anime.synopsis.slice(0, 160),
      images: [{ url: anime.banner_url || anime.poster_url }],
      type: 'video.tv_show',
    },
    twitter: {
      card: 'summary_large_image',
      title: anime.title.english,
      images: [anime.banner_url || anime.poster_url],
    },
  }
}

export default async function AnimeDetailPage({ params }: { params: { slug: string } }) {
  const anime = await getAnime(params.slug)
  if (!anime) notFound()

  // JSON-LD structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: anime.title.english,
    alternateName: anime.title.japanese,
    description: anime.synopsis,
    image: anime.poster_url,
    genre: anime.genres,
    numberOfEpisodes: anime.episodes_count,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AnimeDetailClient anime={anime} />
    </>
  )
}