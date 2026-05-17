import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token    = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // Admin routes require admin role
    if (pathname.startsWith('/admin')) {
      if (token?.role !== 'admin') {
        return NextResponse.redirect(new URL('/', req.url))
      }
    }

    // Profile routes require any auth
    if (pathname.startsWith('/profile') || pathname.startsWith('/watchlist')) {
      if (!token) {
        return NextResponse.redirect(new URL('/?login=1', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Admin and profile pages always require a token check
        const { pathname } = req.nextUrl
        if (pathname.startsWith('/admin') || pathname.startsWith('/profile')) {
          return !!token
        }
        return true  // all other pages are public
      },
    },
  }
)

export const config = {
  matcher: ['/admin/:path*', '/profile/:path*', '/watchlist/:path*'],
}