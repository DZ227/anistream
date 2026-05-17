'use client'

import { useEffect, useRef } from 'react'

// Install: npm install plyr
// Types: npm install @types/plyr --save-dev

interface Props {
  src: string
  type: 'mp4' | 'hls' | 'embed'
  poster?: string
  onTimeUpdate?: (currentTime: number, duration: number) => void
  onProgress?: (progressSeconds: number, completed: boolean) => void
}

export default function VideoPlayer({ src, type, poster, onTimeUpdate, onProgress }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const playerRef = useRef<any>(null)

  useEffect(() => {
    if (!videoRef.current) return

    async function initPlayer() {
      const Plyr = (await import('plyr')).default
      await import('plyr/dist/plyr.css')

      playerRef.current = new Plyr(videoRef.current!, {
        controls: [
          'play-large', 'play', 'rewind', 'fast-forward', 'progress',
          'current-time', 'duration', 'mute', 'volume', 'captions',
          'settings', 'pip', 'airplay', 'fullscreen',
        ],
        settings: ['captions', 'quality', 'speed'],
        speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
        quality: { default: 720, options: [360, 480, 720, 1080] },
        i18n: { speed: 'Speed', quality: 'Quality' },
        keyboard: { focused: true, global: true },
      })

      // HLS support
      if (type === 'hls' && src.includes('.m3u8')) {
        const Hls = (await import('hls.js')).default
        if (Hls.isSupported()) {
          const hls = new Hls()
          hls.loadSource(src)
          hls.attachMedia(videoRef.current!)
        }
      }

      // Time tracking
      playerRef.current.on('timeupdate', () => {
        const t = playerRef.current.currentTime
        const d = playerRef.current.duration
        if (d) onTimeUpdate?.(t, d)
      })

      // Save progress every 10 seconds
      let lastSave = 0
      playerRef.current.on('timeupdate', () => {
        const t = Math.floor(playerRef.current.currentTime)
        const d = Math.floor(playerRef.current.duration)
        if (t - lastSave >= 10) {
          lastSave = t
          onProgress?.(t, d > 0 && t / d >= 0.9)
        }
      })

      playerRef.current.on('ended', () => {
        onProgress?.(Math.floor(playerRef.current.duration), true)
      })
    }

    initPlayer()
    return () => playerRef.current?.destroy()
  }, [src, type])

  // Embed (iframe) type
  if (type === 'embed') {
    return (
      <div className="aspect-video">
        <iframe
          src={src}
          className="w-full h-full"
          allowFullScreen
          allow="autoplay; encrypted-media"
          title="Video player"
        />
      </div>
    )
  }

  return (
    <div className="aspect-video">
      <video
        ref={videoRef}
        className="w-full h-full"
        poster={poster}
        crossOrigin="anonymous"
        playsInline
      >
        <source src={src} type={type === 'hls' ? 'application/x-mpegURL' : 'video/mp4'} />
      </video>
    </div>
  )
}