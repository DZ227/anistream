import type { Metadata } from 'next'
import './globals.css'
import { Providers }  from '@/components/Providers'
import { Navbar }     from '@/components/layout/Navbar'
import { Footer }     from '@/components/layout/Footer'
import AuthModal      from '@/components/auth/AuthModal'

export const metadata: Metadata = {
  title:       { default: 'AniStream — Watch Anime Online', template: '%s | AniStream' },
  description: 'Stream the latest anime episodes in HD for free — updated daily.',
  icons:       { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-screen pt-16">
            {children}
          </main>
          <Footer />
          <AuthModal />
        </Providers>
      </body>
    </html>
  )
}
