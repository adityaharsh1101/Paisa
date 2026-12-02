'use client'

import { useState, useMemo, useEffect } from 'react'
import { formatCompact, formatINR } from '@/lib/utils'
import { Plus, Search, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { toast } from 'sonner'
import {
  subscribeTransactions,
  addTransaction,
  deleteTransaction,
  subscribeCategories,
  subscribeMembers,
  TransactionDoc,
  CategoryDoc,
  MemberDoc,
  initializeOrgIfNeeded
} from '@/lib/firestore-service'

export default function TransactionsClient() {
  const [txs, setTxs] = useState<TransactionDoc[]>([])
  const [categories, setCategories] = useState<CategoryDoc[]>([])
  const [members, setMembers] = useState<MemberDoc[]>([])
  const [loading, setLoading] = useState(true)

  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterYear, setFilterYear] = useState('all')

  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'expense' as 'income' | 'expense',
    category_id: '',
    title: '',
    currency: 'INR',
    amount: '',
    paid_by_name: 'Aditya (Founder)',
    notes: ''
  })

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')

    const unsubTxs = subscribeTransactions('org-paisa-default', (data) => {
      setTxs(data)
      setLoading(false)
    })

    const unsubCats = subscribeCategories('org-paisa-default', (data) => {
      setCategories(data)
    })

    const unsubMembers = subscribeMembers('org-paisa-default', (data) => {
      setMembers(data)
      if (data.length > 0 && !form.paid_by_name) {
        setForm(f => ({ ...f, paid_by_name: data[0].name }))
      }
    })

    return () => {
      unsubTxs()
      unsubCats()
      unsubMembers()
    }
  }, [])

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  const FX_RATES: Record<string, number> = { INR: 1, USD: 86.5, EUR: 92.4, GBP: 109.2 }

  function toINR(amount: number, ccy: string) {
    return amount * (FX_RATES[ccy] || 1)
  }

  async function handleSave() {
    if (!form.amount || !form.date) {
      toast.error('Please specify an amount and date')
      return
    }
    setSaving(true)
    const amount = parseFloat(form.amount)
    const amount_inr = toINR(amount, form.currency)
    const selectedCat = categories.find(c => c.name === form.category_id || c.id === form.category_id) || {
      name: form.type === 'income' ? 'Enterprise Revenue' : 'Infrastructure & Cloud',
      colour: form.type === 'income' ? '#10b981' : '#f97316'
    }

    try {
      await addTransaction('org-paisa-default', {
        title: form.title || selectedCat.name,
        amount_inr,
        amount_original: amount,
        currency: form.currency,
        type: form.type,
        categories: {
          name: selectedCat.name,
          colour: selectedCat.colour
        },
        paid_by_member: {
          name: form.paid_by_name || 'Aditya (Founder)'
        },
        date: form.date,
        notes: form.notes || ''
      })

      setOpen(false)
      setForm(f => ({ ...f, title: '', amount: '', notes: '' }))
      toast.success('Transaction successfully saved to Firebase Firestore')
    } catch (err: any) {
      console.error(err)
      toast.error('Could not save transaction to Firestore')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(txId: string) {
    if (!confirm('Are you sure you want to delete this transaction from Firebase?')) return
    try {
      await deleteTransaction(txId)
      toast.success('Transaction deleted from Firestore')
    } catch (err: any) {
      toast.error('Failed to delete transaction')
    }
  }

  const years = Array.from(new Set(txs.map(t => new Date(t.date).getFullYear()))).sort((a, b) => b - a)

  const filtered = useMemo(() => {
    return txs.filter(t => {
      const q = search.toLowerCase()
      const matchQ = !search || 
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.notes && t.notes.toLowerCase().includes(q)) ||
        (t.categories?.name && t.categories.name.toLowerCase().includes(q)) ||
        (t.paid_by_member?.name && t.paid_by_member.name.toLowerCase().includes(q))
      const matchType = filterType === 'all' || t.type === filterType
      const matchYear = filterYear === 'all' || new Date(t.date).getFullYear() === Number(filterYear)
      return matchQ && matchType && matchYear
    })
  }, [txs, search, filterType, filterYear])

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const totalExpenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const netPosition = totalIncome - totalExpenses

  return (
    <div className="p-6 space-y-5">
      {/* Top summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Inflow', val: formatCompact(totalIncome), col: '#10b981', count: filtered.filter(t => t.type === 'income').length },
          { label: 'Total Outflow', val: formatCompact(totalExpenses), col: '#f97316', count: filtered.filter(t => t.type === 'expense').length },
          { label: 'Net Balance', val: formatCompact(netPosition), col: netPosition >= 0 ? '#10b981' : '#f43f5e', count: filtered.length },
          { label: 'Total Logs', val: `${txs.length} txs`, col: 'var(--text-primary)', count: txs.length },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            <p className="text-lg font-mono font-semibold" style={{ color: s.col }}>{s.val}</p>
            <p className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--text-secondary)' }}>{s.count} matching records</p>
          </div>
        ))}
      </div>

      {/* Action and Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <span className="absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }}><Search size={14} /></span>
            <input
              type="text"
              placeholder="Search title, category, founder, notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs font-mono transition-all outline-none"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
          </div>
          
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono outline-none cursor-pointer"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          >
            <option value="all">All Types</option>
            <option value="income">Inflow (Income)</option>
            <option value="expense">Outflow (Expense)</option>
          </select>

          {years.length > 0 && (
            <select
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-xs font-mono outline-none cursor-pointer"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              <option value="all">All Years</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          )}
        </div>

        <button 
          onClick={() => setOpen(true)} 
          className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Plus size={14} />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Transaction Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-subtle)' }}>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Transaction / Title</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Paid By</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4 text-right">Amount (INR)</th>
                <th className="py-2.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {filtered.map(tx => (
                <tr key={tx.id} className="hover:opacity-90 transition-colors" style={{ background: 'var(--bg-surface)' }}>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{tx.date}</td>
                  <td className="py-3 px-4 font-sans font-medium text-slate-900 dark:text-slate-100 max-w-[240px] truncate">
                    {tx.title || 'Untitled'}
                    {tx.notes && <span className="block text-[10px] text-slate-400 font-mono truncate">{tx.notes}</span>}
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] font-medium inline-block"
                      style={{ 
                        background: tx.categories?.colour ? `${tx.categories.colour}15` : 'var(--bg-subtle)',
                        color: tx.categories?.colour || 'var(--text-secondary)',
                        border: `1px solid ${tx.categories?.colour ? `${tx.categories.colour}30` : 'var(--border)'}`
                      }}
                    >
                      {tx.categories?.name || 'General'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {tx.paid_by_member?.name || 'Founder'}
                  </td>
                  <td className="py-3 px-4">
                    <Badge label={tx.type} variant={tx.type === 'income' ? 'income' : 'expense'} />
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold whitespace-nowrap ${tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatINR(Number(tx.amount_inr))}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button 
                      onClick={() => tx.id && handleDelete(tx.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-500 transition-colors"
                      title="Delete Transaction"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No transactions found in Firebase Firestore matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      <Modal open={open} onClose={() => setOpen(false)} title="Log Master Transaction">
        <div className="space-y-4">
          <div className="flex gap-2">
            {(['expense', 'income'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => set('type', t)}
                className="flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all"
                style={{
                  background: form.type === t ? (t === 'income' ? '#10b981' : '#f97316') : 'var(--bg-subtle)',
                  color: form.type === t ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                {t === 'income' ? '+ Inflow (Income)' : '- Outflow (Expense)'}
              </button>
            ))}
          </div>

          <Input label="Title / Description" placeholder="e.g. AWS Cloud Hosting, Client Advance" value={form.title} onChange={e => set('title', e.target.value)} />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Amount</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={e => set('amount', e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
                <select
                  value={form.currency}
                  onChange={e => set('currency', e.target.value)}
                  className="px-2 py-1.5 rounded-lg text-xs font-mono outline-none"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => set('date', e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Category</label>
              <select
                value={form.category_id}
                onChange={e => set('category_id', e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                <option value="">Select Category</option>
                {categories.map(c => <option key={c.id || c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Paid By / Received By</label>
              <select
                value={form.paid_by_name}
                onChange={e => set('paid_by_name', e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                {members.map(m => <option key={m.id || m.name} value={m.name}>{m.name}</option>)}
              </select>
            </div>
          </div>

          <Input label="Notes / Invoice Reference" placeholder="Optional reference notes" value={form.notes} onChange={e => set('notes', e.target.value)} />

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setOpen(false)} className="btn-secondary px-4 py-2 text-xs">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary px-4 py-2 text-xs">
              {saving ? 'Saving to Firestore...' : 'Save Transaction'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
