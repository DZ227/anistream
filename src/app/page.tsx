import { HeroSlider }  from '@/components/anime/HeroSlider'
import { AnimeGrid }   from '@/components/anime/AnimeGrid'
import Link            from 'next/link'
import { ChevronRight } from 'lucide-react'

async function fetchAnime(params: string) {
  const base = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
  try {
    const res = await fetch(`${base}/api/anime?${params}`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    const data = await res.json()
    return data.data ?? []
  } catch { return [] }
}

export default async function HomePage() {
  const [featured, trending, recent, ongoing] = await Promise.all([
    fetchAnime('featured=true&limit=5&sort=popular'),
    fetchAnime('sort=popular&limit=12'),
    fetchAnime('sort=newest&limit=12'),
    fetchAnime('status=Ongoing&sort=popular&limit=12'),
  ])

  return (
    <>
      {featured.length > 0 && <HeroSlider items={featured} />}

      <div className="max-w-[1400px] mx-auto px-4 py-12 space-y-14">

        {/* Trending */}
        {trending.length > 0 && (
          <section>
            <SectionHeader title="Trending Now" href="/main/anime?sort=popular" />
            <AnimeGrid anime={trending} />
          </section>
        )}

        {/* Ongoing */}
        {ongoing.length > 0 && (
          <section>
            <SectionHeader title="Currently Airing" href="/main/ongoing" />
            <AnimeGrid anime={ongoing} />
          </section>
        )}

        {/* Recently Added */}
        {recent.length > 0 && (
          <section>
            <SectionHeader title="Recently Added" href="/main/anime?sort=newest" />
            <AnimeGrid anime={recent} />
          </section>
        )}

        {/* Empty state when no data */}
        {!featured.length && !trending.length && !ongoing.length && !recent.length && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="text-6xl mb-6">ʕ•ᴥ•ʔ</div>
            <h2 className="text-2xl font-display font-bold mb-2">No anime yet</h2>
            <p className="text-white/40 mb-6">Add some anime from the admin panel to get started.</p>
            <Link href="/admin/anime" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm transition-colors">
              Go to Admin Panel
            </Link>
          </div>
        )}
      </div>
    </>
  )
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h2 className="font-display font-bold text-xl">{title}</h2>
      <Link href={href} className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
        View all <ChevronRight className="w-4 h-4" />
      </Link>
    </div>
  )
}
