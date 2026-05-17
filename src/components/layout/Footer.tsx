import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#080b14] mt-20">
      <div className="max-w-[1400px] mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">A</div>
              <span className="font-display font-bold text-lg">AniStream</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs">
              Your favourite place to watch anime — updated daily with the latest episodes and seasons.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 text-white/70">Browse</h4>
            <ul className="space-y-2 text-sm text-white/40">
              <li><Link href="/main/anime"   className="hover:text-white transition-colors">All Anime</Link></li>
              <li><Link href="/main/ongoing" className="hover:text-white transition-colors">Ongoing</Link></li>
              <li><Link href="/main/anime?status=Completed" className="hover:text-white transition-colors">Completed</Link></li>
              <li><Link href="/main/anime?status=Upcoming"  className="hover:text-white transition-colors">Upcoming</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 text-white/70">Account</h4>
            <ul className="space-y-2 text-sm text-white/40">
              <li><Link href="/auth/login"    className="hover:text-white transition-colors">Login</Link></li>
              <li><Link href="/auth/register" className="hover:text-white transition-colors">Register</Link></li>
              <li><Link href="/profile"       className="hover:text-white transition-colors">Profile</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 text-center text-white/20 text-xs">
          © {new Date().getFullYear()} AniStream. For educational purposes only.
        </div>
      </div>
    </footer>
  )
}
