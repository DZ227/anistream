import mongoose, { Document, Schema } from 'mongoose'

export interface IAnimeTitle {
  english: string
  japanese?: string
  romaji?: string
  synonyms?: string[]
}

export interface IAnime extends Document {
  title: IAnimeTitle
  slug: string
  synopsis: string
  background?: string
  poster_url: string
  banner_url?: string
  type: 'TV' | 'Movie' | 'OVA' | 'ONA' | 'Special'
  episodes_count?: number
  duration?: number             // minutes per episode
  status: 'Ongoing' | 'Completed' | 'Upcoming'
  aired_from?: Date
  aired_to?: Date
  premiered?: { season: string; year: number }
  studios: string[]
  genres: string[]
  rating: number
  rating_count: number
  mal_id?: number
  trailer_url?: string
  view_count: number
  is_featured: boolean
  created_at: Date
  updated_at: Date
}

const AnimeSchema = new Schema<IAnime>({
  title: {
    english:  { type: String, required: true },
    japanese: { type: String },
    romaji:   { type: String },
    synonyms: [String],
  },
  slug:           { type: String, required: true, unique: true, lowercase: true },
  synopsis:       { type: String, required: true },
  background:     { type: String },
  poster_url:     { type: String, required: true },
  banner_url:     { type: String },
  type:           { type: String, enum: ['TV','Movie','OVA','ONA','Special'], default: 'TV' },
  episodes_count: { type: Number },
  duration:       { type: Number },
  status:         { type: String, enum: ['Ongoing','Completed','Upcoming'], default: 'Ongoing' },
  aired_from:     { type: Date },
  aired_to:       { type: Date },
  premiered: {
    season: { type: String, enum: ['Spring','Summer','Fall','Winter'] },
    year:   { type: Number },
  },
  studios:      [{ type: String }],
  genres:       [{ type: String }],
  rating:       { type: Number, default: 0, min: 0, max: 10 },
  rating_count: { type: Number, default: 0 },
  mal_id:       { type: Number },
  trailer_url:  { type: String },
  view_count:   { type: Number, default: 0 },
  is_featured:  { type: Boolean, default: false },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

// Indexes for frequent queries
AnimeSchema.index({ slug: 1 })
AnimeSchema.index({ genres: 1 })
AnimeSchema.index({ status: 1 })
AnimeSchema.index({ view_count: -1 })
AnimeSchema.index({ rating: -1 })
AnimeSchema.index({ 'title.english': 'text', 'title.japanese': 'text', 'title.synonyms': 'text' })

export default mongoose.models.Anime || mongoose.model<IAnime>('Anime', AnimeSchema)