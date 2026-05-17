import { create } from 'zustand'

interface PlayerState {
  isPlaying:       boolean
  volume:          number
  muted:           boolean
  currentTime:     number
  duration:        number
  quality:         string
  subtitleLang:    string | null
  lastAnimeId:     string | null
  lastEpisodeId:   string | null

  setIsPlaying:    (v: boolean) => void
  setVolume:       (v: number) => void
  setMuted:        (v: boolean) => void
  setCurrentTime:  (v: number) => void
  setDuration:     (v: number) => void
  setQuality:      (v: string) => void
  setSubtitleLang: (v: string | null) => void
  setLastWatched:  (animeId: string, episodeId: string) => void
}

export const usePlayerStore = create<PlayerState>((set) => ({
  isPlaying:     false,
  volume:        1,
  muted:         false,
  currentTime:   0,
  duration:      0,
  quality:       'auto',
  subtitleLang:  null,
  lastAnimeId:   null,
  lastEpisodeId: null,

  setIsPlaying:    (isPlaying)   => set({ isPlaying }),
  setVolume:       (volume)      => set({ volume }),
  setMuted:        (muted)       => set({ muted }),
  setCurrentTime:  (currentTime) => set({ currentTime }),
  setDuration:     (duration)    => set({ duration }),
  setQuality:      (quality)     => set({ quality }),
  setSubtitleLang: (subtitleLang) => set({ subtitleLang }),
  setLastWatched:  (lastAnimeId, lastEpisodeId) => set({ lastAnimeId, lastEpisodeId }),
}))
