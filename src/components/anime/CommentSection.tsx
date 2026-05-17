'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { MessageCircle, Heart, Reply } from 'lucide-react'

interface Comment {
  _id:        string
  content:    string
  likes_count: number
  created_at: string
  user_id:    { username: string; profile_picture?: string }
  replies:    Comment[]
}

interface Props { animeId: string }

export default function CommentSection({ animeId }: Props) {
  const { data: session } = useSession()
  const [comments, setComments] = useState<Comment[]>([])
  const [text,     setText]     = useState('')
  const [loading,  setLoading]  = useState(true)
  const [sending,  setSending]  = useState(false)
  const [replyTo,  setReplyTo]  = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/comments?anime_id=${animeId}`)
      .then(r => r.json())
      .then(d => { setComments(d.data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [animeId])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || !session) return
    setSending(true)
    const res  = await fetch('/api/comments', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ anime_id: animeId, content: text.trim(), parent_id: replyTo }),
    })
    const data = await res.json()
    if (data.success) {
      if (replyTo) {
        setComments(prev => prev.map(c => c._id === replyTo
          ? { ...c, replies: [...c.replies, data.data] }
          : c
        ))
      } else {
        setComments(prev => [{ ...data.data, replies: [] }, ...prev])
      }
      setText('')
      setReplyTo(null)
    }
    setSending(false)
  }

  return (
    <div>
      {/* Composer */}
      {session ? (
        <form onSubmit={submit} className="mb-6">
          {replyTo && (
            <div className="mb-2 flex items-center gap-2 text-xs text-indigo-400">
              <Reply className="w-3 h-3" />
              <span>Replying to comment</span>
              <button type="button" onClick={() => setReplyTo(null)} className="text-white/40 hover:text-white ml-auto">✕ Cancel</button>
            </div>
          )}
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={replyTo ? 'Write a reply…' : 'Share your thoughts…'}
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-white/30 outline-none focus:border-indigo-500 resize-none transition-all"
          />
          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={!text.trim() || sending}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
            >
              {sending ? 'Posting…' : replyTo ? 'Reply' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-6 text-center py-6 border border-white/10 rounded-xl text-white/50 text-sm">
          <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <a href="/auth/login" className="text-indigo-400 hover:underline">Log in</a> to leave a comment
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-white/10 rounded w-24" />
                <div className="h-3 bg-white/10 rounded" />
                <div className="h-3 bg-white/10 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-10 text-white/30">
          <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No comments yet. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-5">
          {comments.map(c => <CommentCard key={c._id} comment={c} onReply={() => setReplyTo(c._id)} />)}
        </div>
      )}
    </div>
  )
}

function CommentCard({ comment, onReply }: { comment: Comment; onReply: () => void }) {
  const initials = comment.user_id?.username?.[0]?.toUpperCase() ?? '?'
  return (
    <div>
      <div className="flex gap-3">
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
          {comment.user_id?.profile_picture
            ? <img src={comment.user_id.profile_picture} alt="" className="w-full h-full rounded-full object-cover" />
            : initials
          }
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold">{comment.user_id?.username ?? 'Unknown'}</span>
            <span className="text-xs text-white/30">{new Date(comment.created_at).toLocaleDateString()}</span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">{comment.content}</p>
          <div className="flex items-center gap-3 mt-2">
            <button className="flex items-center gap-1 text-xs text-white/40 hover:text-red-400 transition-colors">
              <Heart className="w-3.5 h-3.5" />{comment.likes_count > 0 ? comment.likes_count : ''}
            </button>
            <button onClick={onReply} className="text-xs text-white/40 hover:text-indigo-400 transition-colors flex items-center gap-1">
              <Reply className="w-3.5 h-3.5" />Reply
            </button>
          </div>
          {comment.replies?.length > 0 && (
            <div className="mt-3 pl-4 border-l border-white/10 space-y-3">
              {comment.replies.map(r => (
                <div key={r._id} className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                    {r.user_id?.username?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <span className="text-xs font-semibold">{r.user_id?.username}</span>
                    <span className="text-[10px] text-white/30 ml-2">{new Date(r.created_at).toLocaleDateString()}</span>
                    <p className="text-xs text-white/60 mt-0.5">{r.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
