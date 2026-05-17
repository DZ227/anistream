'use client'

import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Eye, EyeOff } from 'lucide-react'
import { useAuthModal } from '@/store/useAuthStore'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

const loginSchema = z.object({
  email:    z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z.object({
  username: z.string().min(3, 'At least 3 characters').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, underscore'),
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
  confirm:  z.string(),
}).refine(data => data.password === data.confirm, {
  message: 'Passwords do not match',
  path: ['confirm'],
})

type LoginData    = z.infer<typeof loginSchema>
type RegisterData = z.infer<typeof registerSchema>

export default function AuthModal() {
  const { isOpen, defaultTab, closeModal } = useAuthModal()
  const router = useRouter()

  const [tab,         setTab]        = useState<'login' | 'register'>(defaultTab)
  const [showPass,    setShowPass]   = useState(false)
  const [isLoading,   setIsLoading]  = useState(false)
  const [serverError, setServerError] = useState('')

  // Sync tab with defaultTab
  useEffect(() => { setTab(defaultTab) }, [defaultTab])

  const loginForm = useForm<LoginData>({ resolver: zodResolver(loginSchema) })
  const regForm   = useForm<RegisterData>({ resolver: zodResolver(registerSchema) })

  // Password strength
  const regPassword = regForm.watch('password') ?? ''
  const strength = [
    regPassword.length >= 8,
    /[A-Z]/.test(regPassword),
    /[0-9]/.test(regPassword),
    /[^A-Za-z0-9]/.test(regPassword),
  ].filter(Boolean).length

  const strengthColors = ['', '#ef4444', '#f97316', '#f59e0b', '#22c55e']
  const strengthLabels = ['', 'Too weak', 'Weak', 'Good', 'Strong!']

  async function handleLogin(data: LoginData) {
    setIsLoading(true)
    setServerError('')
    const res = await signIn('credentials', {
      email: data.email, password: data.password, redirect: false,
    })
    setIsLoading(false)
    if (res?.error) {
      setServerError('Invalid email or password')
    } else {
      closeModal()
      router.refresh()
    }
  }

  async function handleRegister(data: RegisterData) {
    setIsLoading(true)
    setServerError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: data.username, email: data.email, password: data.password }),
    })
    const json = await res.json()
    if (!json.success) {
      setServerError(json.error)
      setIsLoading(false)
      return
    }
    // Auto-login after register
    await signIn('credentials', { email: data.email, password: data.password, redirect: false })
    setIsLoading(false)
    closeModal()
    router.refresh()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && closeModal()}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="bg-bg2 border border-border rounded-2xl w-full max-w-md p-8 relative"
          >
            {/* Close */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-bg3 flex items-center justify-center text-muted hover:text-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Logo */}
            <div className="text-center mb-6">
              <p className="font-display font-extrabold text-xl bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                ⬡ AniStream
              </p>
              <p className="text-muted text-xs mt-1">Your anime universe awaits</p>
            </div>

            {/* Tabs */}
            <div className="flex bg-bg3 rounded-xl p-1 mb-6">
              {(['login', 'register'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setServerError('') }}
                  className={`flex-1 py-2 rounded-lg text-sm font-display font-semibold transition-all ${
                    tab === t ? 'bg-indigo-500 text-white' : 'text-muted hover:text-slate-200'
                  }`}
                >
                  {t === 'login' ? 'Log In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {/* Server error */}
            {serverError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-3 py-2 mb-4">
                {serverError}
              </div>
            )}

            {/* LOGIN FORM */}
            {tab === 'login' && (
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <Field label="Email or Username" error={loginForm.formState.errors.email?.message}>
                  <input
                    {...loginForm.register('email')}
                    type="text"
                    placeholder="you@example.com"
                    className="field-input"
                  />
                </Field>
                <Field label="Password" error={loginForm.formState.errors.password?.message}>
                  <div className="relative">
                    <input
                      {...loginForm.register('password')}
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="field-input pr-10"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </Field>
                <div className="text-right">
                  <a href="/forgot-password" className="text-xs text-indigo-400 font-display font-semibold hover:text-purple-400">
                    Forgot password?
                  </a>
                </div>
                <SubmitBtn loading={isLoading}>Log In</SubmitBtn>
                <SocialButtons />
              </form>
            )}

            {/* REGISTER FORM */}
            {tab === 'register' && (
              <form onSubmit={regForm.handleSubmit(handleRegister)} className="space-y-4">
                <Field label="Username" error={regForm.formState.errors.username?.message}>
                  <input {...regForm.register('username')} type="text" placeholder="animefan99" className="field-input" />
                </Field>
                <Field label="Email" error={regForm.formState.errors.email?.message}>
                  <input {...regForm.register('email')} type="email" placeholder="you@example.com" className="field-input" />
                </Field>
                <Field label="Password" error={regForm.formState.errors.password?.message}>
                  <div className="relative">
                    <input
                      {...regForm.register('password')}
                      type={showPass ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
                      className="field-input pr-10"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {/* Strength meter */}
                  {regPassword && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4].map(i => (
                          <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                            style={{ background: i <= strength ? strengthColors[strength] : 'var(--border)' }} />
                        ))}
                      </div>
                      <p className="text-xs" style={{ color: strengthColors[strength] }}>
                        {strengthLabels[strength]}
                      </p>
                    </div>
                  )}
                </Field>
                <Field label="Confirm Password" error={regForm.formState.errors.confirm?.message}>
                  <input {...regForm.register('confirm')} type="password" placeholder="Repeat password" className="field-input" />
                </Field>
                <SubmitBtn loading={isLoading}>Create Account</SubmitBtn>
                <SocialButtons />
              </form>
            )}

            <p className="text-center text-[11px] text-muted mt-4">
              By continuing you agree to our{' '}
              <a href="/terms" className="text-indigo-400 hover:underline">Terms</a> &amp;{' '}
              <a href="/privacy" className="text-indigo-400 hover:underline">Privacy Policy</a>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-display font-bold uppercase tracking-wider text-muted mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}

function SubmitBtn({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-display font-bold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
    >
      {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  )
}

function SocialButtons() {
  return (
    <>
      <div className="flex items-center gap-3 my-1">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted">or continue with</span>
        <div className="flex-1 h-px bg-border" />
      </div>
      <div className="flex gap-2">
        {[
          { name: 'Google', icon: '🔵', provider: 'google' },
          { name: 'Discord', icon: '🟣', provider: 'discord' },
        ].map(p => (
          <button
            key={p.name}
            type="button"
            onClick={() => signIn(p.provider)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-border rounded-xl text-sm font-display font-semibold text-muted hover:border-indigo-500/40 hover:text-slate-200 hover:bg-white/5 transition-all"
          >
            {p.icon} {p.name}
          </button>
        ))}
      </div>
    </>
  )
}