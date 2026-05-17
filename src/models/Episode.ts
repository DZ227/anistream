import mongoose, { Document, Schema } from 'mongoose'

export interface IVideoSource {
  quality: '360p' | '480p' | '720p' | '1080p'
  server_name: string
  url: string
  type: 'mp4' | 'hls' | 'embed'
}

export interface IEpisode extends Document {
  anime_id: mongoose.Types.ObjectId
  episode_number: number
  season_number: number
  title?: string
  thumbnail_url?: string
  video_sources: IVideoSource[]
  subtitles?: Array<{ language: string; url: string }>
  duration?: number
  aired_date?: Date
  view_count: number
  created_at: Date
}

const VideoSourceSchema = new Schema<IVideoSource>({
  quality:     { type: String, enum: ['360p','480p','720p','1080p'], required: true },
  server_name: { type: String, required: true },
  url:         { type: String, required: true },
  type:        { type: String, enum: ['mp4','hls','embed'], default: 'mp4' },
}, { _id: false })

const EpisodeSchema = new Schema<IEpisode>({
  anime_id:       { type: Schema.Types.ObjectId, ref: 'Anime', required: true },
  episode_number: { type: Number, required: true },
  season_number:  { type: Number, default: 1 },
  title:          { type: String },
  thumbnail_url:  { type: String },
  video_sources:  [VideoSourceSchema],
  subtitles: [{
    language: String,
    url: String,
  }],
  duration:   { type: Number },
  aired_date: { type: Date },
  view_count: { type: Number, default: 0 },
}, { timestamps: { createdAt: 'created_at' } })

EpisodeSchema.index({ anime_id: 1, episode_number: 1 }, { unique: true })
EpisodeSchema.index({ anime_id: 1, season_number: 1 })

export default mongoose.models.Episode || mongoose.model<IEpisode>('Episode', EpisodeSchema)