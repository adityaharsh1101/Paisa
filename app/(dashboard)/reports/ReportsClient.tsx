'use client'
import { useState, useMemo } from 'react'
import { formatCompact, formatINR } from '@/lib/utils'
import AreaChart from '@/components/charts/AreaChart'
import BarChart from '@/components/charts/BarChart'
import DonutChart from '@/components/charts/DonutChart'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function ReportsClient({ txs }: { txs: any[] }) {
  const years = Array.from<number>(new Set(txs.map(t => new Date(t.date).getFullYear()))).sort((a, b) => b - a)
  const [year, setYear] = useState(years[0] || new Date().getFullYear())

  const filtered = useMemo(() => txs.filter(t => new Date(t.date).getFullYear() === year), [txs, year])

  const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr), 0)
  const expenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr), 0)
  const ebitda = income - expenses
  const margin = income > 0 ? (ebitda / income * 100) : 0

  const monthlyData = MONTHS.map((name, mi) => ({
    name,
    income: filtered.filter(t => t.type === 'income' && new Date(t.date).getMonth() === mi).reduce((s, t) => s + Number(t.amount_inr), 0),
    expenses: filtered.filter(t => t.type === 'expense' && new Date(t.date).getMonth() === mi).reduce((s, t) => s + Number(t.amount_inr), 0),
  }))

  const incCats: Record<string, { value: number, colour: string }> = {}
  filtered.filter(t => t.type === 'income').forEach(t => {
    const k = t.categories?.name || 'Other'; if (!incCats[k]) incCats[k] = { value: 0, colour: t.categories?.colour || '#14b8a6' }; incCats[k].value += Number(t.amount_inr)
  })
  const expCats: Record<string, { value: number, colour: string }> = {}
  filtered.filter(t => t.type === 'expense').forEach(t => {
    const k = t.categories?.name || 'Other'; if (!expCats[k]) expCats[k] = { value: 0, colour: t.categories?.colour || '#f97316' }; expCats[k].value += Number(t.amount_inr)
  })

  const incCatData = Object.entries(incCats).sort((a, b) => b[1].value - a[1].value).map(([name, { value, colour }]) => ({ name, value, colour }))
  const expCatData = Object.entries(expCats).sort((a, b) => b[1].value - a[1].value).map(([name, { value, colour }]) => ({ name, value, colour }))

  const pnlRows = [
    { label: 'Gross Revenue', value: income, bold: false, indent: false },
    { label: 'Total Expenses', value: expenses, bold: false, indent: false },
    { label: 'EBITDA', value: ebitda, bold: true, indent: false },
    { label: 'Net Profit / (Loss)', value: ebitda, bold: true, indent: false },
    { label: 'Net Margin', value: margin, bold: false, indent: false, isPercent: true },
  ]

  return (
    <div className="p-6 space-y-5">
      {/* Year selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-400">Financial Year:</span>
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          {years.map(y => (
            <button key={y} onClick={() => setYear(y)}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={year === y ? { background: 'linear-gradient(135deg,#f97316,#ea580c)', color: 'white' } : { color: '#64748b' }}>
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* P&L Summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Income', value: formatCompact(income), col: '#14b8a6' },
          { label: 'Total Expenses', value: formatCompact(expenses), col: '#f97316' },
          { label: 'EBITDA', value: formatCompact(ebitda), col: ebitda >= 0 ? '#22c55e' : '#ef4444' },
          { label: 'Net Margin', value: `${margin.toFixed(1)}%`, col: margin >= 20 ? '#22c55e' : margin >= 0 ? '#f59e0b' : '#ef4444' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-slate-400 mb-1">{s.label}</p>
            <p className="text-xl font-mono font-bold" style={{ color: s.col }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Monthly chart */}
        <div className="col-span-2 card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Monthly P&L — {year}</h3>
          <AreaChart data={monthlyData} />
        </div>

        {/* P&L Statement */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">P&L Statement</h3>
          <div className="space-y-2">
            {pnlRows.map((row, i) => (
              <div key={i} className={`flex justify-between py-2 border-b last:border-0 ${row.bold ? 'font-bold' : ''}`}
                style={{ borderColor: 'var(--border)' }}>
                <span className={`text-sm ${row.bold ? 'text-white' : 'text-slate-400'}`}>{row.label}</span>
                <span className={`text-sm font-mono ${row.bold ? (row.value >= 0 ? 'text-emerald-400' : 'text-red-400') : 'text-white'}`}>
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
          <h3 className="text-sm font-semibold text-white mb-4">Income by Category</h3>
          {incCatData.length > 0 ? (
            <div className="flex gap-4 items-center">
              <div className="flex-shrink-0 w-40"><DonutChart data={incCatData} /></div>
              <div className="flex-1 space-y-2">
                {incCatData.map(c => (
                  <div key={c.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.colour }} />
                    <span className="text-xs text-slate-400 flex-1 truncate">{c.name}</span>
                    <span className="text-xs font-mono font-bold text-white">{formatCompact(c.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <p className="text-xs text-slate-500 text-center py-8">No income data for {year}</p>}
        </div>

        {/* Expense breakdown */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Expenses by Category</h3>
          {expCatData.length > 0 ? (
            <BarChart data={expCatData} />
          ) : <p className="text-xs text-slate-500 text-center py-8">No expense data for {year}</p>}
        </div>
      </div>
    </div>
  )
}
