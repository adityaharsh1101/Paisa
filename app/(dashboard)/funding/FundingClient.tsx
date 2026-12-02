'use client'

import { useState, useEffect } from 'react'
import { Plus, Landmark, DollarSign, PieChart, ShieldCheck, Trash2 } from 'lucide-react'
import { formatCompact, formatINR } from '@/lib/utils'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import { toast } from 'sonner'
import { 
  subscribeFundingRounds, 
  addFundingRound, 
  deleteFundingRound, 
  FundingRoundDoc, 
  initializeOrgIfNeeded 
} from '@/lib/firestore-service'

export default function FundingClient() {
  const [rounds, setRounds] = useState<FundingRoundDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    investor: '',
    roundType: 'Pre-Seed',
    ccy: 'INR' as 'INR' | 'USD' | 'EUR',
    amount: '',
    equityPct: '5.0',
    valuation: '',
    stage: 'Closed',
    status: 'Received',
    notes: ''
  })

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsub = subscribeFundingRounds('org-paisa-default', (data) => {
      setRounds(data)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const totalRaised = rounds.reduce((s, r) => s + Number(r.amountInr || 0), 0)
  const totalDilution = rounds.reduce((s, r) => s + parseFloat(r.equityPct || '0'), 0)
  const latestValuation = rounds[rounds.length - 1]?.valuationInr || (totalRaised > 0 ? totalRaised * 10 : 0)

  async function handleSave() {
    if (!form.investor || !form.amount) {
      toast.error('Please enter investor name and round amount')
      return
    }
    setSaving(true)
    const amt = parseFloat(form.amount)
    const amountInr = form.ccy === 'USD' ? amt * 86.5 : (form.ccy === 'EUR' ? amt * 92.4 : amt)
    const valInr = form.valuation ? parseFloat(form.valuation) : (amountInr / (parseFloat(form.equityPct || '5') / 100))

    try {
      await addFundingRound('org-paisa-default', {
        date: form.date,
        investor: form.investor,
        roundType: form.roundType,
        ccy: form.ccy,
        amountCcy: amt,
        amountInr,
        equityPct: `${parseFloat(form.equityPct || '0').toFixed(1)}%`,
        valuationInr: Math.round(valInr),
        stage: form.stage,
        status: form.status,
        notes: form.notes
      })

      setOpen(false)
      setForm({
        date: new Date().toISOString().split('T')[0],
        investor: '',
        roundType: 'Seed',
        ccy: 'INR',
        amount: '',
        equityPct: '5.0',
        valuation: '',
        stage: 'Closed',
        status: 'Received',
        notes: ''
      })
      toast.success('Funding round added to Firebase Firestore')
    } catch (err) {
      toast.error('Failed to add round to Firestore')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to remove this funding record?')) return
    try {
      await deleteFundingRound(id)
      toast.success('Funding record deleted from Firestore')
    } catch (e) {
      toast.error('Failed to delete funding record')
    }
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header and Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-tabular tracking-tight">Funding Log & Cap Table Evolution</h1>
          <p className="text-xs text-slate-500">
            Investment rounds, multi-currency conversions, and post-money cap table dilution
          </p>
        </div>
        <button 
          onClick={() => setOpen(true)}
          className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Plus size={14} />
          <span>Add Investment Round</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <Landmark size={14} />
            <span className="text-[10px] font-mono uppercase tracking-wider">Total Capital Raised</span>
          </div>
          <p className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatINR(totalRaised)}</p>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5">{rounds.length} tranches logged</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <PieChart size={14} />
            <span className="text-[10px] font-mono uppercase tracking-wider">Total Equity Dilution</span>
          </div>
          <p className="text-xl font-mono font-bold text-orange-600 dark:text-orange-400">{totalDilution.toFixed(1)}%</p>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5">Founders retain {(100 - totalDilution).toFixed(1)}%</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <DollarSign size={14} />
            <span className="text-[10px] font-mono uppercase tracking-wider">Latest Post-Money Valuation</span>
          </div>
          <p className="text-xl font-mono font-bold text-slate-900 dark:text-slate-100">{formatINR(latestValuation)}</p>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5">Most recent round</p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-mono uppercase tracking-wider">Active Cap Table Status</span>
          </div>
          <p className="text-xl font-mono font-bold text-blue-600 dark:text-blue-400">Verified</p>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5">Firestore synced</p>
        </div>
      </div>

      {/* Funding Rounds Table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold">Investment Rounds & Tranches</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-subtle)' }}>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Investor / Entity</th>
                <th className="py-2.5 px-3">Round Type</th>
                <th className="py-2.5 px-3">Amount (Original)</th>
                <th className="py-2.5 px-3 text-right">Amount (INR)</th>
                <th className="py-2.5 px-3 text-right">Equity Dilution</th>
                <th className="py-2.5 px-3 text-right">Post-Money Valuation</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {rounds.map((r) => (
                <tr key={r.id} className="hover:opacity-90 transition-colors">
                  <td className="py-3 px-3 text-slate-500 whitespace-nowrap">{r.date}</td>
                  <td className="py-3 px-3 font-sans font-medium text-slate-900 dark:text-slate-100">
                    {r.investor}
                    {r.notes && <span className="block text-[10px] text-slate-400 font-mono truncate">{r.notes}</span>}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
                      {r.roundType}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold">{r.ccy} {r.amountCcy.toLocaleString()}</td>
                  <td className="py-3 px-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(r.amountInr)}</td>
                  <td className="py-3 px-3 text-right text-orange-600 dark:text-orange-400 font-medium">{r.equityPct}</td>
                  <td className="py-3 px-3 text-right font-medium text-slate-800 dark:text-slate-200">{formatINR(r.valuationInr)}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.status === 'Received' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-600'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button 
                      onClick={() => r.id && handleDelete(r.id)} 
                      className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                      title="Delete Round"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
              {rounds.length === 0 && !loading && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No investment rounds recorded in Firebase Firestore. Click &quot;Add Investment Round&quot; above to log your first tranche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Round Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Log Investment Round / Grant">
        <div className="space-y-4">
          <Input 
            label="Investor Name / Syndicate" 
            placeholder="e.g. Angel Syndicate Alpha, Y Combinator" 
            value={form.investor} 
            onChange={e => setForm(f => ({ ...f, investor: e.target.value }))} 
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Round Stage</label>
              <select
                value={form.roundType}
                onChange={e => setForm(f => ({ ...f, roundType: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                <option value="Pre-Seed">Pre-Seed</option>
                <option value="Seed">Seed Tranche</option>
                <option value="Bridge">Bridge Round</option>
                <option value="Series A">Series A</option>
                <option value="Grant">Govt / Non-Dilutive Grant</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Round Amount</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  placeholder="e.g. 1500000"
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
                <select
                  value={form.ccy}
                  onChange={e => setForm(f => ({ ...f, ccy: e.target.value as any }))}
                  className="px-2 py-1.5 rounded-lg text-xs font-mono outline-none"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            <Input 
              label="Equity Dilution (%)" 
              placeholder="e.g. 5.0" 
              type="number"
              value={form.equityPct} 
              onChange={e => setForm(f => ({ ...f, equityPct: e.target.value }))} 
            />
          </div>

          <Input 
            label="Optional Target Valuation (INR)" 
            placeholder="Auto-calculated if blank" 
            type="number"
            value={form.valuation} 
            onChange={e => setForm(f => ({ ...f, valuation: e.target.value }))} 
          />

          <Input 
            label="Round Notes / Use of Funds" 
            placeholder="e.g. Runway extension & core engineering hires" 
            value={form.notes} 
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} 
          />

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setOpen(false)} className="btn-secondary px-4 py-2 text-xs">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary px-4 py-2 text-xs">
              {saving ? 'Saving...' : 'Save to Firestore'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
