'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Info, ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { Badge, statusVariant } from '@/components/ui/Badge'
import { truncate } from '@/lib/utils'
import type { IAnimeType } from '@/types'

interface HeroSliderProps {
  items: IAnimeType[]
}

export function HeroSlider({ items }: HeroSliderProps) {
  const [index, setIndex]       = useState(0)
  const [direction, setDirection] = useState(1)

  const paginate = useCallback((dir: number) => {
    setDirection(dir)
    setIndex(i => (i + dir + items.length) % items.length)
  }, [items.length])

  useEffect(() => {
    if (items.length <= 1) return
    const id = setInterval(() => paginate(1), 7000)
    return () => clearInterval(id)
  }, [paginate, items.length])

  if (!items.length) return null

  const current = items[index]
  const variants = {
    enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:  (d: number) => ({ x: d > 0 ? '-100%' : '100%', opacity: 0 }),
  }

  return (
    <div className="relative w-full h-[85vh] overflow-hidden rounded-none">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          {/* Banner */}
          {current.banner_url ? (
            <Image
              src={current.banner_url}
              alt={current.title.english}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          ) : (
            <Image
              src={current.poster_url}
              alt={current.title.english}
              fill
              priority
              className="object-cover object-top blur-sm scale-105"
              sizes="100vw"
            />
          )}

          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080b14] via-[#080b14]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080b14]/80 via-transparent to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 flex items-end pb-20 px-4">
            <div className="max-w-[1400px] mx-auto w-full">
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="max-w-xl"
              >
                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant={statusVariant(current.status)}>{current.status}</Badge>
                  <Badge variant="type">{current.type}</Badge>
                  {current.rating > 0 && (
                    <span className="flex items-center gap-1 text-xs text-yellow-400">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {current.rating.toFixed(1)}
                    </span>
                  )}
                </div>

                <h1 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl text-white mb-3 leading-tight">
                  {current.title.english}
                </h1>

                {/* Genres */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {current.genres.slice(0, 4).map(g => (
                    <Badge key={g} variant="genre">{g}</Badge>
                  ))}
                </div>

                <p className="text-white/60 text-sm md:text-base leading-relaxed mb-6">
                  {truncate(current.synopsis, 180)}
                </p>

                <div className="flex gap-3">
                  <Link href={`/anime/${current.slug}`}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors">
                    <Play className="w-4 h-4 fill-current" /> Watch Now
                  </Link>
                  <Link href={`/anime/${current.slug}`}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition-colors backdrop-blur-sm">
                    <Info className="w-4 h-4" /> Details
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next */}
      {items.length > 1 && (
        <>
          <button onClick={() => paginate(-1)}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-xl text-white transition-all">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button onClick={() => paginate(1)}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-xl text-white transition-all">
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {items.map((_, i) => (
              <button key={i} onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i) }}
                className={`rounded-full transition-all ${i === index ? 'w-6 h-2 bg-indigo-500' : 'w-2 h-2 bg-white/30 hover:bg-white/60'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
