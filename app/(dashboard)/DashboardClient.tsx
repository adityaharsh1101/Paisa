'use client'
import { useState } from 'react'
import AreaChart from '@/components/charts/AreaChart'
import DonutChart from '@/components/charts/DonutChart'
import Badge from '@/components/ui/Badge'
import { formatINR, formatCompact } from '@/lib/utils'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

export default function DashboardClient({ chartData, catData, recentTxs, balances, members }: any) {
  const [chartTab, setChartTab] = useState<'overview' | 'breakdown'>('overview')

  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Main chart — 2 cols */}
      <div className="col-span-2 card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Income vs Expenses</h3>
          <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--bg-hover)' }}>
            {(['overview', 'breakdown'] as const).map(t => (
              <button key={t} onClick={() => setChartTab(t)}
                className="px-3 py-1 rounded-md text-xs font-medium transition-all capitalize"
                style={chartTab === t ? { background: 'var(--bg-card)', color: 'white' } : { color: '#64748b' }}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 mb-4">
          {[{ label: 'Income', color: '#14b8a6' }, { label: 'Expenses', color: '#f97316' }].map(l => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
              <span className="text-xs text-slate-400">{l.label}</span>
            </div>
          ))}
        </div>
        {chartTab === 'overview'
          ? <AreaChart data={chartData} />
          : (
            <div className="flex items-center gap-6">
              <div className="flex-shrink-0"><DonutChart data={catData} /></div>
              <div className="flex-1 space-y-2">
                {catData.map((c: any) => (
                  <div key={c.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.colour }} />
                    <span className="text-xs text-slate-400 flex-1 truncate">{c.name}</span>
                    <span className="text-xs font-mono font-bold text-white">{formatCompact(c.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        }
      </div>

      {/* Split Balance — 1 col */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Split Balance</h3>
        <div className="space-y-3">
          {balances.map((b: any) => (
            <div key={b.member_id} className="p-3 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-white">{b.member_name}</span>
                <span className={`text-xs font-mono font-bold ${Number(b.balance) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {Number(b.balance) >= 0 ? '+' : ''}{formatCompact(Number(b.balance))}
                </span>
              </div>
              <div className="flex gap-2 text-xs text-slate-500">
                <span>Paid {formatCompact(Number(b.total_paid))}</span>
                <span>·</span>
                <span>Owed {formatCompact(Number(b.total_owed))}</span>
              </div>
              {/* Balance bar */}
              <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-card)' }}>
                <div className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.abs(Number(b.balance)) / Math.max(Number(b.total_paid), 1) * 100)}%`,
                    background: Number(b.balance) >= 0 ? '#22c55e' : '#ef4444'
                  }} />
              </div>
            </div>
          ))}
          {balances.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-4">Add transactions to see split balance</p>
          )}
        </div>
      </div>

      {/* Recent Transactions — full width */}
      <div className="col-span-3 card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Recent Transactions</h3>
          <a href="/transactions" className="text-xs font-medium transition-all hover:opacity-80" style={{ color: '#f97316' }}>View all →</a>
        </div>
        <div className="space-y-1">
          {recentTxs.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">No transactions yet. Add your first one!</p>
          )}
          {recentTxs.map((tx: any) => (
            <div key={tx.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-white/5 cursor-pointer">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                style={{ background: 'var(--bg-hover)' }}>
                {tx.categories?.icon || (tx.type === 'income' ? '💰' : '💸')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{tx.description || tx.categories?.name || 'Transaction'}</p>
                <p className="text-xs text-slate-500">{tx.categories?.name} · {new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge label={tx.status} variant={tx.status as any} />
                <div className={`flex items-center gap-1 font-mono text-sm font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                  {tx.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} className="text-slate-400" />}
                  {formatCompact(Number(tx.amount_inr))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
