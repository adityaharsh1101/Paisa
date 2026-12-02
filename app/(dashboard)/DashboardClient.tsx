'use client'

import { useState, useEffect } from 'react'
import AreaChart from '@/components/charts/AreaChart'
import DonutChart from '@/components/charts/DonutChart'
import Badge from '@/components/ui/Badge'
import KpiCard from '@/components/ui/KpiCard'
import { formatCompact, formatINR } from '@/lib/utils'
import { ArrowUp, ArrowDown, Plus, Sparkles } from 'lucide-react'
import { 
  subscribeTransactions, 
  subscribeMembers, 
  subscribeCompanySettings, 
  initializeOrgIfNeeded,
  TransactionDoc,
  MemberDoc,
  CompanySettingsDoc
} from '@/lib/firestore-service'
import Link from 'next/link'

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function DashboardClient() {
  const [txs, setTxs] = useState<TransactionDoc[]>([])
  const [members, setMembers] = useState<MemberDoc[]>([])
  const [settings, setSettings] = useState<CompanySettingsDoc | null>(null)
  const [loading, setLoading] = useState(true)
  const [chartTab, setChartTab] = useState<'overview' | 'breakdown'>('overview')

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')

    const unsubTxs = subscribeTransactions('org-paisa-default', (data) => {
      setTxs(data)
      setLoading(false)
    })

    const unsubMembers = subscribeMembers('org-paisa-default', (data) => {
      setMembers(data)
    })

    const unsubSettings = subscribeCompanySettings('org-paisa-default', (data) => {
      setSettings(data)
    })

    return () => {
      unsubTxs()
      unsubMembers()
      unsubSettings()
    }
  }, [])

  const year = new Date().getFullYear()
  const currentMonthIdx = new Date().getMonth()

  // Live Calculations from Firestore
  const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const totalExpenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const netPosition = totalIncome - totalExpenses
  const monthlyBurn = totalExpenses / (currentMonthIdx + 1 || 1)
  const runway = monthlyBurn > 0 ? (totalIncome / monthlyBurn) : (totalIncome > 0 ? 99 : 0)
  const burnMultiple = totalIncome > 0 ? (totalExpenses / totalIncome) : (totalExpenses > 0 ? 9.9 : 0)

  // Chart Data by Month
  const chartData = MONTH_NAMES.map((name, mi) => ({
    name,
    income: txs.filter(t => t.type === 'income' && new Date(t.date).getFullYear() === year && new Date(t.date).getMonth() === mi).reduce((s, t) => s + Number(t.amount_inr || 0), 0),
    expenses: txs.filter(t => t.type === 'expense' && new Date(t.date).getFullYear() === year && new Date(t.date).getMonth() === mi).reduce((s, t) => s + Number(t.amount_inr || 0), 0),
  }))

  // Category Breakdown
  const catBreakdown: Record<string, { value: number; colour: string }> = {}
  txs.filter(t => t.type === 'expense').forEach(t => {
    const cat = t.categories?.name || 'Other'
    const col = t.categories?.colour || '#f97316'
    if (!catBreakdown[cat]) catBreakdown[cat] = { value: 0, colour: col }
    catBreakdown[cat].value += Number(t.amount_inr || 0)
  })
  const catData = Object.entries(catBreakdown)
    .sort((a, b) => b[1].value - a[1].value)
    .slice(0, 6)
    .map(([name, { value, colour }]) => ({ name, value, colour }))

  // Split Balances (Dynamic from live transactions & members)
  const totalExpenseSplit = totalExpenses
  const memberBalances = members.map(m => {
    const paid = txs.filter(t => t.type === 'expense' && t.paid_by_member?.name === m.name).reduce((s, t) => s + Number(t.amount_inr || 0), 0)
    const splitFraction = (m.split_ratio || 50) / 100
    const owedShare = totalExpenseSplit * splitFraction
    const balance = paid - owedShare
    return {
      member_id: m.id || m.name,
      member_name: m.name,
      total_paid: paid,
      total_owed: owedShare,
      balance,
    }
  })

  const kpis = [
    { label: 'Total Income', value: formatCompact(totalIncome), sub: `${year} YTD (Live)`, accent: '#10b981', trend: { val: 'Live DB', positive: true } },
    { label: 'Total Expenses', value: formatCompact(totalExpenses), sub: `${year} YTD (Live)`, accent: '#f97316', trend: { val: 'Live DB', positive: false } },
    { label: 'Net Position', value: formatCompact(netPosition), sub: netPosition >= 0 ? 'Profitable' : 'Deficit position', accent: netPosition >= 0 ? '#10b981' : '#f43f5e' },
    { label: 'Runway', value: runway >= 99 ? '∞' : `${runway.toFixed(1)} mo`, sub: runway < 6 ? 'Critical' : runway < 12 ? 'Monitor closely' : 'Healthy runway', accent: runway < 6 ? '#f43f5e' : runway < 12 ? '#f59e0b' : '#10b981' },
    { label: 'Monthly Burn', value: formatCompact(monthlyBurn), sub: 'Trailing average', accent: '#a855f7' },
    { label: 'Burn Multiple', value: burnMultiple > 0 ? `${burnMultiple.toFixed(2)}x` : '0.00x', sub: burnMultiple < 1 ? 'High efficiency' : burnMultiple < 2 ? 'Normal range' : 'High burn', accent: '#f43f5e' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Live KPIs */}
      <div className="grid grid-cols-3 gap-4">
        {kpis.map(k => <KpiCard key={k.label} {...k} />)}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Main Chart — 2 cols */}
        <div className="col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold tracking-tight">Income vs Expenses Trajectory</h3>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Live aggregation from Firestore</p>
            </div>
            <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
              {(['overview', 'breakdown'] as const).map(t => (
                <button 
                  key={t} 
                  onClick={() => setChartTab(t)}
                  className="px-3 py-1 rounded-md text-xs font-medium transition-all capitalize"
                  style={{
                    background: chartTab === t ? 'var(--bg-surface)' : 'transparent',
                    color: chartTab === t ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: chartTab === t ? 600 : 400
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4 mb-4">
            {[{ label: 'Income', color: '#10b981' }, { label: 'Expenses', color: '#f97316' }].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: l.color }} />
                <span className="text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>{l.label}</span>
              </div>
            ))}
          </div>

          {chartTab === 'overview' ? (
            <AreaChart data={chartData} />
          ) : (
            <div className="flex items-center gap-6 py-4">
              {catData.length > 0 ? (
                <>
                  <div className="flex-shrink-0"><DonutChart data={catData} /></div>
                  <div className="flex-1 space-y-2">
                    {catData.map((c: any) => (
                      <div key={c.name} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.colour }} />
                        <span className="text-xs flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>{c.name}</span>
                        <span className="text-xs font-mono font-bold">{formatCompact(c.value)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-center w-full py-8" style={{ color: 'var(--text-muted)' }}>
                  No expense categories recorded yet
                </p>
              )}
            </div>
          )}
        </div>

        {/* Live Split Balance — 1 col */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Founder Split Balance</h3>
            <Link href="/split-ledger" className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
              Ledger →
            </Link>
          </div>
          <div className="space-y-3">
            {memberBalances.map((b: any) => (
              <div key={b.member_id} className="p-3.5 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--bg-subtle)' }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium">{b.member_name}</span>
                  <span className="text-xs font-mono font-bold" style={{ color: b.balance >= 0 ? '#10b981' : '#f43f5e' }}>
                    {b.balance >= 0 ? '+' : ''}{formatCompact(b.balance)}
                  </span>
                </div>
                <div className="flex gap-2 text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                  <span>Paid {formatCompact(b.total_paid)}</span>
                  <span>·</span>
                  <span>Share {formatCompact(b.total_owed)}</span>
                </div>
                <div className="mt-2.5 h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div 
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${totalExpenses > 0 ? Math.min(100, Math.abs(b.balance) / (totalExpenses || 1) * 100) : 0}%`,
                      background: b.balance >= 0 ? '#10b981' : '#f43f5e'
                    }} 
                  />
                </div>
              </div>
            ))}
            {memberBalances.length === 0 && (
              <p className="text-xs text-center py-6" style={{ color: 'var(--text-muted)' }}>No split balances yet</p>
            )}
          </div>
        </div>

        {/* Live Recent Transactions — full width */}
        <div className="col-span-3 card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Recent Transactions (Live Database)</h3>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Real-time Firestore stream</p>
            </div>
            <Link href="/transactions" className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1">
              <Plus size={13} />
              <span>Log Transaction</span>
            </Link>
          </div>

          <div className="space-y-1">
            {txs.length === 0 && !loading && (
              <div className="text-center py-10 space-y-3">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No transactions in your Firebase Firestore database yet.</p>
                <Link href="/transactions" className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-2">
                  <Plus size={14} />
                  <span>Add First Transaction</span>
                </Link>
              </div>
            )}
            {txs.slice(0, 8).map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all hover:opacity-80" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center border flex-shrink-0" style={{ borderColor: 'var(--border)', background: 'var(--bg-subtle)' }}>
                  {tx.type === 'income' ? (
                    <ArrowUp size={13} className="text-emerald-500" />
                  ) : (
                    <ArrowDown size={13} className="text-rose-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{tx.title || tx.categories?.name || 'Transaction'}</p>
                  <p className="text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>
                    {tx.categories?.name || 'General'} · {tx.paid_by_member?.name ? `Paid by ${tx.paid_by_member.name}` : ''} · {tx.date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge label={tx.type} variant={tx.type === 'income' ? 'income' : 'expense'} />
                  <div className={`flex items-center gap-0.5 font-mono text-xs font-semibold ${tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatINR(Number(tx.amount_inr))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}


