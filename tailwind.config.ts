import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#080b14',
          2: '#0f1623',
          3: '#141c2e',
          card: '#111827',
          elevated: '#141c2e',
        },
        border: 'rgba(255,255,255,0.08)',
        muted:  'rgba(255,255,255,0.45)',
        indigo: { DEFAULT: '#6366f1' },
        purple: { DEFAULT: '#8b5cf6' },
        accent: '#3b82f6',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      maxWidth: { site: '1400px' },
    },
  },
  plugins: [],
}
export default config