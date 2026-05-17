'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

const schema = z.object({
  username: z.string().min(3, 'At least 3 characters').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, underscore only'),
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
  confirm:  z.string(),
}).refine(d => d.password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] })

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const router           = useRouter()
  const [showPw, setShowPw]     = useState(false)
  const [error,  setError]      = useState('')

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const pw = watch('password') ?? ''
  const strength = [pw.length >= 6, /[A-Z]/.test(pw), /[0-9]/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length
  const strengthColor = ['', '#ef4444', '#f97316', '#f59e0b', '#22c55e'][strength]
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]

  async function onSubmit(data: FormData) {
    setError('')
    const res  = await fetch('/api/auth/register', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ username: data.username, email: data.email, password: data.password }),
    })
    const json = await res.json()
    if (!json.success && !json.message) { setError(json.error ?? 'Registration failed'); return }
    await signIn('credentials', { email: data.email, password: data.password, redirect: false })
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">A</div>
            <span className="font-display font-bold text-xl">AniStream</span>
          </Link>
          <h1 className="text-2xl font-display font-bold">Create account</h1>
          <p className="text-white/40 text-sm mt-1">Join the community</p>
        </div>

        <div className="bg-[#111827] border border-white/10 rounded-2xl p-8">
          {error && <div className="mb-4 px-3 py-2.5 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {[
              { name: 'username' as const, label: 'Username', type: 'text', placeholder: 'animefan99' },
              { name: 'email'    as const, label: 'Email',    type: 'email', placeholder: 'you@example.com' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">{f.label}</label>
                <input {...register(f.name)} type={f.type} placeholder={f.placeholder} className="field-input" />
                {errors[f.name] && <p className="mt-1 text-xs text-red-400">{errors[f.name]?.message}</p>}
              </div>
            ))}

            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Min. 6 characters" className="field-input pr-10" />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pw && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="h-1 flex-1 rounded-full transition-all"
                        style={{ background: i <= strength ? strengthColor : 'rgba(255,255,255,0.1)' }} />
                    ))}
                  </div>
                  <p className="text-xs" style={{ color: strengthColor }}>{strengthLabel}</p>
                </div>
              )}
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">Confirm Password</label>
              <input {...register('confirm')} type="password" placeholder="Repeat password" className="field-input" />
              {errors.confirm && <p className="mt-1 text-xs text-red-400">{errors.confirm.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
