'use client'

import { useState, useMemo, useEffect } from 'react'
import { formatCompact, formatINR } from '@/lib/utils'
import AreaChart from '@/components/charts/AreaChart'
import BarChart from '@/components/charts/BarChart'
import DonutChart from '@/components/charts/DonutChart'
import { subscribeTransactions, TransactionDoc, initializeOrgIfNeeded } from '@/lib/firestore-service'
import Link from 'next/link'
import { Plus } from 'lucide-react'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function ReportsClient() {
  const [txs, setTxs] = useState<TransactionDoc[]>([])
  const [loading, setLoading] = useState(true)
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsub = subscribeTransactions('org-paisa-default', (data) => {
      setTxs(data)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const years = Array.from<number>(new Set(txs.map(t => new Date(t.date).getFullYear()))).sort((a, b) => b - a)
  if (years.length === 0) years.push(currentYear)

  const [activeTab, setActiveTab] = useState<'annual' | 'all_years'>('annual')
  const [year, setYear] = useState(years[0] || currentYear)

  const filtered = useMemo(() => txs.filter(t => new Date(t.date).getFullYear() === year), [txs, year])

  const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const expenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const ebitda = income - expenses
  const margin = income > 0 ? (ebitda / income * 100) : 0

  const monthlyData = MONTHS.map((name, mi) => ({
    name,
    income: filtered.filter(t => t.type === 'income' && new Date(t.date).getMonth() === mi).reduce((s, t) => s + Number(t.amount_inr || 0), 0),
    expenses: filtered.filter(t => t.type === 'expense' && new Date(t.date).getMonth() === mi).reduce((s, t) => s + Number(t.amount_inr || 0), 0),
  }))

  const incCats: Record<string, { value: number, colour: string }> = {}
  filtered.filter(t => t.type === 'income').forEach(t => {
    const k = t.categories?.name || 'Revenue'; 
    if (!incCats[k]) incCats[k] = { value: 0, colour: t.categories?.colour || '#10b981' }; 
    incCats[k].value += Number(t.amount_inr || 0)
  })
  const expCats: Record<string, { value: number, colour: string }> = {}
  filtered.filter(t => t.type === 'expense').forEach(t => {
    const k = t.categories?.name || 'General Expense'; 
    if (!expCats[k]) expCats[k] = { value: 0, colour: t.categories?.colour || '#f97316' }; 
    expCats[k].value += Number(t.amount_inr || 0)
  })

  const incCatData = Object.entries(incCats).sort((a, b) => b[1].value - a[1].value).map(([name, { value, colour }]) => ({ name, value, colour }))
  const expCatData = Object.entries(expCats).sort((a, b) => b[1].value - a[1].value).map(([name, { value, colour }]) => ({ name, value, colour }))

  const pnlRows = [
    { label: 'Gross Inflow (Revenue & Funding)', value: income, bold: false, indent: false },
    { label: 'Total Operating Outflow (Expenses)', value: expenses, bold: false, indent: false },
    { label: 'Operating Profit (EBITDA)', value: ebitda, bold: true, indent: false },
    { label: 'Net Profit / (Loss)', value: ebitda, bold: true, indent: false },
    { label: 'Net Operating Margin', value: margin, bold: false, indent: false, isPercent: true },
  ]

  // All-Years Summary Data
  const summaryYears = [2023, 2024, 2025, 2026, 2027]
  const allYearsData = summaryYears.map(y => {
    const yTxs = txs.filter(t => new Date(t.date).getFullYear() === y)
    const rev = yTxs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
    const exp = yTxs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
    const net = rev - exp
    const mrg = rev > 0 ? (net / rev * 100) : 0
    return { year: y, rev, exp, net, margin: mrg, count: yTxs.length }
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-tabular tracking-tight">Financial Statements & Analytics</h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Live cloud ledger aggregation, P&L generation, and 5-year comparative matrix
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
          <button
            onClick={() => setActiveTab('annual')}
            className="px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all"
            style={{
              background: activeTab === 'annual' ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === 'annual' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: activeTab === 'annual' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
            }}
          >
            Annual P&L
          </button>
          <button
            onClick={() => setActiveTab('all_years')}
            className="px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all"
            style={{
              background: activeTab === 'all_years' ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === 'all_years' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: activeTab === 'all_years' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
            }}
          >
            All-Years Summary
          </button>
        </div>
      </div>

      {activeTab === 'annual' ? (
        <>
          {/* Year selector */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>Financial Year:</span>
            <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
              {years.map(y => (
                <button 
                  key={y} 
                  onClick={() => setYear(y)}
                  className="px-3 py-1 rounded-md text-xs font-mono transition-all"
                  style={{
                    background: year === y ? 'var(--bg-surface)' : 'transparent',
                    color: year === y ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: year === y ? 600 : 400
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* P&L Summary Cards */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Total Inflow', value: formatCompact(income), col: '#10b981' },
              { label: 'Total Outflow', value: formatCompact(expenses), col: '#f97316' },
              { label: 'EBITDA (Net Profit)', value: formatCompact(ebitda), col: ebitda >= 0 ? '#10b981' : '#f43f5e' },
              { label: 'Net Margin', value: `${margin.toFixed(1)}%`, col: margin >= 20 ? '#10b981' : margin >= 0 ? '#f59e0b' : '#f43f5e' },
            ].map(s => (
              <div key={s.label} className="card p-4">
                <p className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                <p className="text-lg font-mono font-semibold" style={{ color: s.col }}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Monthly chart */}
            <div className="col-span-2 card p-5">
              <h3 className="text-sm font-semibold mb-4">Monthly Financial Trajectory — {year}</h3>
              <AreaChart data={monthlyData} />
            </div>

            {/* P&L Statement */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4">P&L Statement ({year})</h3>
              <div className="space-y-1">
                {pnlRows.map((row, i) => (
                  <div key={i} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                    <span className={`text-xs ${row.bold ? 'font-semibold' : ''}`} style={{ color: row.bold ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                      {row.label}
                    </span>
                    <span className="text-xs font-mono" style={{ color: row.bold ? (row.value >= 0 ? '#10b981' : '#f43f5e') : 'var(--text-primary)', fontWeight: row.bold ? 600 : 400 }}>
                      {row.isPercent ? `${row.value.toFixed(1)}%` : formatCompact(row.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Income breakdown */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4">Inflow Categories ({year})</h3>
              {incCatData.length > 0 ? (
                <div className="flex gap-4 items-center">
                  <div className="flex-shrink-0 w-40"><DonutChart data={incCatData} /></div>
                  <div className="flex-1 space-y-2">
                    {incCatData.map(c => (
                      <div key={c.name} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.colour }} />
                        <span className="text-xs flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>{c.name}</span>
                        <span className="text-xs font-mono font-semibold">{formatCompact(c.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <p className="text-xs text-center py-8" style={{ color: 'var(--text-muted)' }}>No inflow recorded for {year}</p>}
            </div>

            {/* Expense breakdown */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4">Outflow Breakdown ({year})</h3>
              {expCatData.length > 0 ? (
                <BarChart data={expCatData} />
              ) : <p className="text-xs text-center py-8" style={{ color: 'var(--text-muted)' }}>No expenses recorded for {year}</p>}
            </div>
          </div>
        </>
      ) : (
        /* All-Years Summary Comparison Table */
        <div className="card p-6 space-y-6">
          <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border)' }}>
            <div>
              <h3 className="text-sm font-semibold">5-Year Historical & Projected Performance</h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Live database comparison matching the Soulamore All-Years Summary matrix
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                  <th className="py-2.5 px-3">Metric</th>
                  {summaryYears.map(y => (
                    <th key={y} className="py-2.5 px-3 text-right">FY {y}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                <tr>
                  <td className="py-3 px-3 font-sans font-medium" style={{ color: 'var(--text-primary)' }}>Total Inflow (Revenue/Funding)</td>
                  {allYearsData.map(d => (
                    <td key={d.year} className="py-3 px-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                      {formatINR(d.rev)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-3 font-sans font-medium" style={{ color: 'var(--text-primary)' }}>Total Outflow (Expenses)</td>
                  {allYearsData.map(d => (
                    <td key={d.year} className="py-3 px-3 text-right text-rose-600 dark:text-rose-400">
                      {formatINR(d.exp)}
                    </td>
                  ))}
                </tr>
                <tr className="font-semibold" style={{ background: 'var(--bg-subtle)' }}>
                  <td className="py-3 px-3 font-sans" style={{ color: 'var(--text-primary)' }}>Net Operating Margin (EBITDA)</td>
                  {allYearsData.map(d => (
                    <td key={d.year} className="py-3 px-3 text-right" style={{ color: d.net >= 0 ? '#10b981' : '#f43f5e' }}>
                      {formatINR(d.net)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-3 font-sans text-xs" style={{ color: 'var(--text-secondary)' }}>Operating Margin %</td>
                  {allYearsData.map(d => (
                    <td key={d.year} className="py-3 px-3 text-right" style={{ color: d.margin >= 0 ? '#10b981' : '#f43f5e' }}>
                      {d.margin.toFixed(1)}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-3 font-sans text-xs" style={{ color: 'var(--text-secondary)' }}>Recorded Live Transactions</td>
                  {allYearsData.map(d => (
                    <td key={d.year} className="py-3 px-3 text-right" style={{ color: 'var(--text-muted)' }}>
                      {d.count} txs
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
