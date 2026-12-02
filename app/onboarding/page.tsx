'use client'
export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'

export default function OnboardingPage() {
  const supabase = createClient()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ orgName: '', founderName: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleCreate() {
    if (!form.orgName || !form.founderName) return
    setLoading(true); setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // Create org
    const slug = slugify(form.orgName) + '-' + Math.random().toString(36).slice(2,6)
    const { data: org, error: orgErr } = await supabase
      .from('organisations').insert({ name: form.orgName, slug }).select().single()
    if (orgErr || !org) { setError('Failed to create organisation. Try again.'); setLoading(false); return }

    // Add member
    await supabase.from('members').insert({
      org_id: org.id, user_id: user.id,
      email: user.email!, name: form.founderName,
      avatar_url: user.user_metadata?.avatar_url || null,
      role: 'owner'
    })

    // Seed defaults
    await supabase.rpc('seed_org_defaults', { p_org_id: org.id })
    router.push('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-base)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #f97316, transparent 70%)' }} />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #a855f7, transparent 70%)' }} />
      </div>

      <div className="relative z-10 w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold"
              style={{ background: 'linear-gradient(135deg, #f97316, #fbbf24)' }}>₹</div>
            <span className="text-2xl font-bold tracking-tight gradient-text">Paisa</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Set up your workspace</h1>
          <p className="text-slate-400 text-sm">Takes 30 seconds. You can change everything later.</p>
        </div>

        <div className="card p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400">Your startup / company name</label>
            <input value={form.orgName} onChange={e => set('orgName', e.target.value)}
              placeholder="e.g. Soulamore"
              className="w-full px-3 py-3 rounded-xl text-white placeholder-slate-600 outline-none text-sm"
              style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400">Your name</label>
            <input value={form.founderName} onChange={e => set('founderName', e.target.value)}
              placeholder="e.g. Aditya"
              className="w-full px-3 py-3 rounded-xl text-white placeholder-slate-600 outline-none text-sm"
              style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }} />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button onClick={handleCreate} disabled={loading || !form.orgName || !form.founderName}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
            {loading ? 'Creating workspace...' : 'Create workspace →'}
          </button>
        </div>
      </div>
    </div>
  )
}
