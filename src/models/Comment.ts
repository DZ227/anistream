import mongoose, { Document, Schema } from 'mongoose'

export interface IComment extends Document {
  user_id: mongoose.Types.ObjectId
  anime_id: mongoose.Types.ObjectId
  content: string
  parent_id?: mongoose.Types.ObjectId    // null = top-level, set = reply
  likes: mongoose.Types.ObjectId[]       // user IDs who liked
  likes_count: number
  is_deleted: boolean
  created_at: Date
  updated_at: Date
}

const CommentSchema = new Schema<IComment>({
  user_id:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  anime_id: { type: Schema.Types.ObjectId, ref: 'Anime', required: true },
  content:  { type: String, required: true, maxlength: 2000 },
  parent_id:   { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
  likes:       [{ type: Schema.Types.ObjectId, ref: 'User' }],
  likes_count: { type: Number, default: 0 },
  is_deleted:  { type: Boolean, default: false },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

CommentSchema.index({ anime_id: 1, created_at: -1 })
CommentSchema.index({ parent_id: 1 })

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema)