'use client'
import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { formatCompact, formatINR } from '@/lib/utils'
import { Plus, Search, Filter, ArrowUpRight, ArrowDownRight, Trash2, Edit3 } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Badge from '@/components/ui/Badge'

export default function TransactionsClient({
  initialTxs, categories, members, fxRates, orgId, currentMemberId, currentRole
}: any) {
  const supabase = createClient()
  const [txs, setTxs] = useState(initialTxs)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterYear, setFilterYear] = useState('all')
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'expense', category_id: '', description: '',
    currency: 'INR', amount: '', paid_by: currentMemberId,
    split_type: '50/50', status: 'confirmed', notes: ''
  })

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  const fxMap = Object.fromEntries(fxRates.map((r: any) => [r.from_ccy, r.rate]))

  function toINR(amount: number, ccy: string) {
    if (ccy === 'INR') return amount
    return amount * (fxMap[ccy] || 1)
  }

  async function handleSave() {
    if (!form.amount || !form.date) return
    setSaving(true)
    const amount = parseFloat(form.amount)
    const amount_inr = toINR(amount, form.currency)

    const { data: tx, error } = await supabase.from('transactions').insert({
      org_id: orgId, date: form.date, type: form.type,
      category_id: form.category_id || null,
      description: form.description || null,
      currency: form.currency, amount, amount_inr,
      paid_by: form.paid_by || null,
      split_type: form.split_type, status: form.status,
      notes: form.notes || null, created_by: null,
    }).select('*, categories(*), paid_by_member:paid_by(id, name)').single()

    if (!error && tx) {
      // Create splits
      if (form.split_type === '50/50' && members.length >= 2) {
        const splits = members.map((m: any) => ({
          transaction_id: tx.id, member_id: m.id,
          share_pct: 50, share_amount: amount_inr * 0.5
        }))
        await supabase.from('transaction_splits').insert(splits)
      } else if (form.split_type !== 'custom') {
        const payerMember = members.find((m: any) => m.id === form.paid_by)
        if (payerMember) {
          await supabase.from('transaction_splits').insert({
            transaction_id: tx.id, member_id: payerMember.id,
            share_pct: 100, share_amount: amount_inr
          })
        }
      }
      setTxs((prev: any[]) => [tx, ...prev])
      setOpen(false)
      setForm(f => ({ ...f, description: '', amount: '', notes: '' }))
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this transaction?')) return
    await supabase.from('transactions').delete().eq('id', id)
    setTxs((prev: any[]) => prev.filter((t: any) => t.id !== id))
  }

  const years = Array.from<string>(new Set(txs.map((t: any) => new Date(t.date).getFullYear().toString()))).sort((a, b) => b.localeCompare(a))

  const filtered = useMemo(() => txs.filter((t: any) => {
    const matchSearch = !search || (t.description || '').toLowerCase().includes(search.toLowerCase()) || (t.categories?.name || '').toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || t.type === filterType
    const matchYear = filterYear === 'all' || new Date(t.date).getFullYear().toString() === filterYear
    return matchSearch && matchType && matchYear
  }), [txs, search, filterType, filterYear])

  const totalFiltered = { income: filtered.filter((t: any) => t.type === 'income').reduce((s: number, t: any) => s + Number(t.amount_inr), 0), expense: filtered.filter((t: any) => t.type === 'expense').reduce((s: number, t: any) => s + Number(t.amount_inr), 0) }

  const expCats = categories.filter((c: any) => c.type === 'expense')
  const incCats = categories.filter((c: any) => c.type === 'income')
  const shownCats = form.type === 'expense' ? expCats : incCats

  return (
    <div className="p-6 space-y-4">
      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Shown Income', val: formatCompact(totalFiltered.income), col: '#14b8a6' },
          { label: 'Shown Expenses', val: formatCompact(totalFiltered.expense), col: '#f97316' },
          { label: 'Net', val: formatCompact(totalFiltered.income - totalFiltered.expense), col: totalFiltered.income >= totalFiltered.expense ? '#22c55e' : '#ef4444' },
        ].map(s => (
          <div key={s.label} className="card px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">{s.label}</span>
            <span className="text-sm font-mono font-bold" style={{ color: s.col }}>{s.val}</span>
          </div>
        ))}
      </div>

      {/* Filters + Add button */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }} />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-sm text-white outline-none"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filterYear} onChange={e => setFilterYear(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-sm text-white outline-none"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <option value="all">All years</option>
          {years.map((y: string) => <option key={y} value={y}>{y}</option>)}
        </select>
        <button onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap"
          style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
          <Plus size={14} /> Add Transaction
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="grid text-xs font-medium text-slate-500 px-4 py-3 border-b"
          style={{ gridTemplateColumns: '1fr 140px 100px 120px 100px 80px 44px', borderColor: 'var(--border)' }}>
          <span>Transaction</span><span>Category</span><span>Date</span>
          <span>Paid By</span><span>Status</span><span className="text-right">Amount</span><span />
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {filtered.length === 0 && (
            <div className="px-4 py-12 text-center text-slate-500 text-sm">
              No transactions found. {search ? 'Try clearing your search.' : 'Add your first one!'}
            </div>
          )}
          {filtered.map((tx: any) => (
            <div key={tx.id} className="grid items-center px-4 py-3 hover:bg-white/5 transition-all cursor-pointer group"
              style={{ gridTemplateColumns: '1fr 140px 100px 120px 100px 80px 44px' }}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                  style={{ background: 'var(--bg-hover)' }}>
                  {tx.categories?.icon || (tx.type === 'income' ? '💰' : '💸')}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{tx.description || 'No description'}</p>
                  {tx.split_type && <p className="text-xs text-slate-600">{tx.split_type}</p>}
                </div>
              </div>
              <span className="text-xs text-slate-400 truncate">{tx.categories?.name || '—'}</span>
              <span className="text-xs text-slate-400">{new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
              <span className="text-xs text-slate-400 truncate">{tx.paid_by_member?.name || '—'}</span>
              <Badge label={tx.status} variant={tx.status as any} />
              <div className={`flex items-center justify-end gap-0.5 font-mono text-sm font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                {tx.type === 'income' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} className="text-slate-500" />}
                {formatCompact(Number(tx.amount_inr))}
              </div>
              <div className="flex justify-end">
                <button onClick={() => handleDelete(tx.id)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Transaction Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Add Transaction">
        <div className="space-y-4">
          {/* Type toggle */}
          <div className="flex gap-2 p-1 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
            {['expense', 'income'].map(t => (
              <button key={t} onClick={() => set('type', t)}
                className="flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
                style={form.type === t
                  ? { background: t === 'income' ? '#14b8a6' : '#f97316', color: 'white' }
                  : { color: '#64748b' }}>
                {t === 'income' ? '📈' : '💸'} {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Category</label>
              <select value={form.category_id} onChange={e => set('category_id', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                <option value="">Select category</option>
                {shownCats.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <Input label="Description" placeholder="What was this for?" value={form.description} onChange={e => set('description', e.target.value)} />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Amount</label>
              <div className="flex">
                <select value={form.currency} onChange={e => set('currency', e.target.value)}
                  className="px-2 py-2.5 rounded-l-xl text-sm text-white outline-none border-r-0"
                  style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRight: 'none' }}>
                  {['INR', 'EUR', 'USD'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-r-xl text-sm text-white placeholder-slate-600 outline-none"
                  style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }} />
              </div>
              {form.amount && form.currency !== 'INR' && (
                <p className="text-xs text-slate-500">≈ {formatINR(toINR(parseFloat(form.amount) || 0, form.currency))} INR</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Paid By</label>
              <select value={form.paid_by} onChange={e => set('paid_by', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                {members.map((m: any) => <option key={m.id} value={m.id}>{m.name || m.email}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Split</label>
              <select value={form.split_type} onChange={e => set('split_type', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                <option value="50/50">50/50</option>
                <option value="member_a_100">Founder A 100%</option>
                <option value="member_b_100">Founder B 100%</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="disputed">Disputed</option>
              </select>
            </div>
          </div>

          <Input label="Notes (optional)" placeholder="Any extra context..." value={form.notes} onChange={e => set('notes', e.target.value)} />

          <div className="flex gap-3 pt-2">
            <button onClick={() => setOpen(false)}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all"
              style={{ border: '1px solid var(--border)' }}>Cancel</button>
            <button onClick={handleSave} disabled={saving || !form.amount}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
              {saving ? 'Saving...' : 'Add Transaction'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
