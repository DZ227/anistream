import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IWatchHistory {
  anime_id: mongoose.Types.ObjectId
  episode_id: mongoose.Types.ObjectId
  progress: number        // seconds watched
  completed: boolean
  watched_at: Date
}

export interface IUser extends Document {
  username: string
  email: string
  password: string
  profile_picture?: string
  bio?: string
  role: 'user' | 'admin'
  watchlist: mongoose.Types.ObjectId[]
  favorites: mongoose.Types.ObjectId[]
  watch_history: IWatchHistory[]
  created_at: Date
  updated_at: Date
  comparePassword(candidate: string): Promise<boolean>
}

const WatchHistorySchema = new Schema<IWatchHistory>({
  anime_id:   { type: Schema.Types.ObjectId, ref: 'Anime', required: true },
  episode_id: { type: Schema.Types.ObjectId, ref: 'Episode', required: true },
  progress:   { type: Number, default: 0 },
  completed:  { type: Boolean, default: false },
  watched_at: { type: Date, default: Date.now },
}, { _id: false })

const UserSchema = new Schema<IUser>({
  username:        { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30 },
  email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:        { type: String, required: true, minlength: 6 },
  profile_picture: { type: String, default: '' },
  bio:             { type: String, default: '', maxlength: 500 },
  role:            { type: String, enum: ['user', 'admin'], default: 'user' },
  watchlist:       [{ type: Schema.Types.ObjectId, ref: 'Anime' }],
  favorites:       [{ type: Schema.Types.ObjectId, ref: 'Anime' }],
  watch_history:   [WatchHistorySchema],
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Compare password method
UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password)
}

// Index for search performance
UserSchema.index({ email: 1 })
UserSchema.index({ username: 1 })

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)