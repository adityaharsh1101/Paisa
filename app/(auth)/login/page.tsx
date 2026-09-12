'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { auth, googleProvider, githubProvider, signInWithPopup, signInAnonymously } from '@/lib/firebase'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  async function handleGoogleLogin() {
    setLoading('google')
    setMessage(null)
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' })
      const result = await signInWithPopup(auth, googleProvider)
      if (result.user) {
        // Save minimal session info and redirect
        localStorage.setItem('paisa_user', JSON.stringify({
          uid: result.user.uid,
          email: result.user.email,
          name: result.user.displayName,
          photoURL: result.user.photoURL,
        }))
        router.push('/')
      }
    } catch (error: any) {
      console.error("Google Auth error:", error)
      if (error.code !== 'auth/popup-closed-by-user') {
        setMessage({ type: 'error', text: error.message || 'Google sign-in failed. Please try again.' })
      }
    } finally {
      setLoading(null)
    }
  }

  async function handleGithubLogin() {
    setLoading('github')
    setMessage(null)
    try {
      const result = await signInWithPopup(auth, githubProvider)
      if (result.user) {
        localStorage.setItem('paisa_user', JSON.stringify({
          uid: result.user.uid,
          email: result.user.email,
          name: result.user.displayName,
          photoURL: result.user.photoURL,
        }))
        router.push('/')
      }
    } catch (error: any) {
      console.error("GitHub Auth error:", error)
      if (error.code !== 'auth/popup-closed-by-user') {
        setMessage({ type: 'error', text: error.message || 'GitHub sign-in failed. Please try again.' })
      }
    } finally {
      setLoading(null)
    }
  }

  async function handleDemoAccess() {
    setLoading('demo')
    try {
      const result = await signInAnonymously(auth)
      localStorage.setItem('paisa_user', JSON.stringify({
        uid: result.user.uid,
        name: 'Guest Founder',
        email: 'founder@demo.paisa.app',
      }))
      router.push('/')
    } catch (e: any) {
      // Fallback direct navigate
      router.push('/')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'var(--bg-base)' }}>

      {/* Background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #f97316, transparent 70%)' }} />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #a855f7, transparent 70%)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #14b8a6, transparent 70%)' }} />
      </div>

      {/* Grid lines */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md mx-4 animate-slide-up">
        <div className="card p-8 glow-orange">

          {/* Logo */}
          <div className="mb-6 text-center">
            <div className="inline-flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold"
                style={{ background: 'linear-gradient(135deg, #f97316, #fbbf24)' }}>
                ₹
              </div>
              <span className="text-2xl font-bold tracking-tight gradient-text">Paisa</span>
            </div>
            <p className="text-slate-400 text-xs">Finance for co-founders. Split fairly. Build boldly.</p>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {[
              { label: 'Burn tracked', val: '₹2.4Cr' },
              { label: 'Startups', val: '120+' },
              { label: 'Splits logged', val: '18K+' },
            ].map(({ label, val }) => (
              <div key={label} className="rounded-xl p-2.5 text-center"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                <div className="text-base font-bold gradient-text">{val}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Feedback message */}
          {message && (
            <div className={`p-3 rounded-lg text-xs mb-4 text-center font-medium ${
              message.type === 'error' 
                ? 'bg-red-500/10 border border-red-500/20 text-red-400' 
                : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
            }`}>
              {message.text}
            </div>
          )}

          {/* Auth Action Buttons */}
          <div className="space-y-3">
            {/* Google button */}
            <button
              onClick={handleGoogleLogin}
              disabled={Boolean(loading)}
              className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl font-semibold text-sm transition-all duration-200 relative overflow-hidden group shadow-md"
              style={{
                background: loading === 'google' ? 'var(--bg-hover)' : 'linear-gradient(135deg, #f97316, #ea580c)',
                color: 'white',
                border: '1px solid rgba(249,115,22,0.3)',
              }}>
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }} />
              {loading === 'google' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10" />
              ) : (
                <>
                  <svg className="w-5 h-5 relative z-10" viewBox="0 0 24 24">
                    <path fill="white" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="rgba(255,255,255,0.8)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="rgba(255,255,255,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="rgba(255,255,255,0.9)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span className="relative z-10 font-bold">Continue with Google</span>
                </>
              )}
            </button>

            {/* Secondary Row: GitHub + Demo */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleGithubLogin}
                disabled={Boolean(loading)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: '#e2e8f0' }}
              >
                {loading === 'github' ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                    </svg>
                    <span>GitHub</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDemoAccess}
                disabled={Boolean(loading)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                style={{ background: 'var(--bg-hover)', border: '1px solid rgba(251, 191, 36, 0.2)' }}
              >
                <span>⚡ Guest Demo</span>
              </button>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-500 mt-5">
            By signing in, you agree to our Terms & Privacy Policy.
            <br />Free to start. Powered by Firebase Auth.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 justify-center mt-6">
          {['50/50 splits', 'Burn rate', 'P&L reports', 'Multi-currency', 'Team access'].map(f => (
            <span key={f} className="text-xs px-3 py-1 rounded-full text-slate-400"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
