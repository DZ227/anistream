export interface IAnimeTitle {
  english:    string
  japanese?:  string
  romaji?:    string
  synonyms?:  string[]
}

export interface IAnimeType {
  _id:            string
  title:          IAnimeTitle
  slug:           string
  synopsis:       string
  background?:    string
  poster_url:     string
  banner_url?:    string
  type:           'TV' | 'Movie' | 'OVA' | 'ONA' | 'Special'
  episodes_count?: number
  duration?:      number
  status:         'Ongoing' | 'Completed' | 'Upcoming'
  aired_from?:    string
  aired_to?:      string
  premiered?:     { season: string; year: number }
  studios:        string[]
  genres:         string[]
  rating:         number
  rating_count:   number
  mal_id?:        number
  trailer_url?:   string
  view_count:     number
  is_featured:    boolean
  created_at:     string
  updated_at:     string
}

export interface IVideoSource {
  quality:     '360p' | '480p' | '720p' | '1080p'
  server_name: string
  url:         string
  type:        'mp4' | 'hls' | 'embed'
}

export interface IEpisodeType {
  _id:            string
  anime_id:       string
  episode_number: number
  season_number:  number
  title?:         string
  thumbnail_url?: string
  video_sources:  IVideoSource[]
  subtitles?:     { language: string; url: string }[]
  duration?:      number
  aired_date?:    string
  view_count:     number
  created_at:     string
}

export interface IUserType {
  _id: string
  username: string
  email: string
  profile_picture?: string
  bio?: string
  role: 'user' | 'admin'
  watchlist: string[]
  favorites: string[]
}

export interface IWatchHistoryType {
  anime_id: string
  episode_id: string
  progress: number
  completed: boolean
  watched_at: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface AnimeFilters {
  genre?: string
  status?: string
  type?: string
  year?: number
  season?: string
  search?: string
  sort?: 'newest' | 'oldest' | 'rating' | 'title' | 'popular'
  page?: number
  limit?: number
}
