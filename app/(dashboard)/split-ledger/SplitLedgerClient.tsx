'use client'

import { useState, useEffect } from 'react'
import { formatCompact, formatINR } from '@/lib/utils'
import { ArrowUp, ArrowDown, Users, CheckCircle2, DollarSign } from 'lucide-react'
import { subscribeTransactions, subscribeMembers, TransactionDoc, MemberDoc, initializeOrgIfNeeded } from '@/lib/firestore-service'
import Link from 'next/link'

export default function SplitLedgerClient() {
  const [txs, setTxs] = useState<TransactionDoc[]>([])
  const [members, setMembers] = useState<MemberDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsubTxs = subscribeTransactions('org-paisa-default', (data) => {
      setTxs(data)
      setLoading(false)
    })
    const unsubMembers = subscribeMembers('org-paisa-default', (data) => {
      setMembers(data)
    })
    return () => {
      unsubTxs()
      unsubMembers()
    }
  }, [])

  const expenseTxs = txs.filter(t => t.type === 'expense')
  const totalExpenses = expenseTxs.reduce((s, t) => s + Number(t.amount_inr || 0), 0)

  // Compute live founder split matrix
  const splitBalances = members.map(m => {
    const paid = expenseTxs
      .filter(t => t.paid_by_member?.name === m.name)
      .reduce((s, t) => s + Number(t.amount_inr || 0), 0)
    const splitRatio = m.split_ratio || 50
    const owedShare = totalExpenses * (splitRatio / 100)
    const netBalance = paid - owedShare
    return {
      id: m.id || m.name,
      name: m.name,
      role: m.role,
      splitRatio,
      paid,
      owedShare,
      netBalance,
    }
  })

  // Identify who owes whom
  const creditors = splitBalances.filter(b => b.netBalance > 0.01).sort((a, b) => b.netBalance - a.netBalance)
  const debtors = splitBalances.filter(b => b.netBalance < -0.01).sort((a, b) => a.netBalance - b.netBalance)

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Top Banner Summary */}
      <div className="card p-6 flex items-center justify-between flex-wrap gap-4" style={{ background: 'var(--bg-card)' }}>
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Split Engine Status</span>
          <h2 className="text-lg font-bold mt-0.5">Founder Split & Expense Balance Pool</h2>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic 50/50 & custom equity settlement based on live transaction records in Firebase
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Total Expense Pool</span>
            <span className="text-xl font-mono font-bold text-slate-900 dark:text-slate-100">{formatINR(totalExpenses)}</span>
          </div>
          <Link href="/transactions" className="btn-primary px-3.5 py-2 text-xs">
            Log Shared Expense
          </Link>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 gap-4">
        {splitBalances.map((b) => {
          const isOverpaid = b.netBalance >= 0
          return (
            <div key={b.id} className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs" style={{ background: isOverpaid ? 'var(--pastel-green-bg)' : 'var(--pastel-red-bg)', color: isOverpaid ? 'var(--pastel-green-txt)' : 'var(--pastel-red-txt)' }}>
                    {b.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{b.name}</h3>
                    <p className="text-[10px] font-mono text-slate-400">{b.splitRatio}% Agreed Split Share</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Net Position</span>
                  <span className={`text-base font-mono font-bold ${isOverpaid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {isOverpaid ? '+' : ''}{formatINR(b.netBalance)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <div className="p-3 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
                  <span className="text-[10px] font-mono text-slate-400 block">Actual Cash Paid</span>
                  <span className="text-sm font-mono font-semibold">{formatINR(b.paid)}</span>
                </div>
                <div className="p-3 rounded-lg" style={{ background: 'var(--bg-subtle)' }}>
                  <span className="text-[10px] font-mono text-slate-400 block">Calculated Fair Share</span>
                  <span className="text-sm font-mono font-semibold">{formatINR(b.owedShare)}</span>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                  <span>Contribution Share</span>
                  <span>{totalExpenses > 0 ? ((b.paid / totalExpenses) * 100).toFixed(1) : 0}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div 
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${totalExpenses > 0 ? Math.min(100, (b.paid / totalExpenses) * 100) : 0}%`,
                      background: isOverpaid ? '#10b981' : '#f43f5e'
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Live Settlement Recommendation */}
      {debtors.length > 0 && creditors.length > 0 && (
        <div className="card p-5 border-dashed" style={{ borderColor: 'var(--border-accent)', background: 'var(--bg-subtle)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-amber-500/10 text-amber-500 flex-shrink-0">
              <CheckCircle2 size={16} />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono">Suggested Settlement</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                <span className="font-semibold">{debtors[0].name}</span> pays <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{formatINR(Math.abs(debtors[0].netBalance))}</span> directly to <span className="font-semibold">{creditors[0].name}</span> to bring both founder ledgers to parity (₹0.00).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Shared Expense Audit Trail */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold">Shared Expense Allocations (Live Log)</h3>
          <span className="text-xs font-mono text-slate-400">{expenseTxs.length} shared expenses</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-subtle)' }}>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Expense Title</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Paid By</th>
                <th className="py-2.5 px-4 text-right">Total Paid</th>
                <th className="py-2.5 px-4 text-right">Per-Founder Share (50%)</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {expenseTxs.map((tx) => (
                <tr key={tx.id} className="hover:opacity-90 transition-colors">
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{tx.date}</td>
                  <td className="py-3 px-4 font-sans font-medium text-slate-900 dark:text-slate-100">{tx.title}</td>
                  <td className="py-3 px-4">
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] font-medium inline-block"
                      style={{ 
                        background: tx.categories?.colour ? `${tx.categories.colour}15` : 'var(--bg-subtle)',
                        color: tx.categories?.colour || 'var(--text-secondary)'
                      }}
                    >
                      {tx.categories?.name || 'General'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{tx.paid_by_member?.name || 'Founder'}</td>
                  <td className="py-3 px-4 text-right font-semibold text-rose-600 dark:text-rose-400">{formatINR(Number(tx.amount_inr))}</td>
                  <td className="py-3 px-4 text-right text-slate-500">{formatINR(Number(tx.amount_inr) * 0.5)}</td>
                </tr>
              ))}
              {expenseTxs.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No shared expenses recorded in Firestore yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
