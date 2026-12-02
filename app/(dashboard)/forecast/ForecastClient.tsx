'use client'

import { useState, useMemo, useEffect } from 'react'
import { TrendingUp, Flame, AlertCircle, RefreshCw } from 'lucide-react'
import { formatCompact, formatINR } from '@/lib/utils'
import AreaChart from '@/components/charts/AreaChart'
import { subscribeTransactions, TransactionDoc, initializeOrgIfNeeded } from '@/lib/firestore-service'

const MONTH_NAMES = [
  'Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6',
  'Month 7', 'Month 8', 'Month 9', 'Month 10', 'Month 11', 'Month 12'
]

export default function ForecastClient() {
  const [txs, setTxs] = useState<TransactionDoc[]>([])
  const [growthRate, setGrowthRate] = useState(8) // 8% monthly revenue growth
  const [expenseGrowth, setExpenseGrowth] = useState(3) // 3% cost inflation
  const [customBaseRev, setCustomBaseRev] = useState<number | null>(null)
  const [customBaseExp, setCustomBaseExp] = useState<number | null>(null)

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsub = subscribeTransactions('org-paisa-default', (data) => setTxs(data))
    return () => unsub()
  }, [])

  const currentMonthIdx = new Date().getMonth()
  const totalRev = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const totalExp = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  
  // Base numbers derived from trailing average or defaults
  const autoBaseRev = totalRev > 0 ? (totalRev / (currentMonthIdx + 1 || 1)) : 250000
  const autoBaseExp = totalExp > 0 ? (totalExp / (currentMonthIdx + 1 || 1)) : 120000

  const baseRev = customBaseRev !== null ? customBaseRev : autoBaseRev
  const baseExp = customBaseExp !== null ? customBaseExp : autoBaseExp

  const forecastData = useMemo(() => {
    let currentRev = baseRev
    let currentExp = baseExp
    let cumulativeNet = 0

    return MONTH_NAMES.map((name, i) => {
      if (i > 0) {
        currentRev = currentRev * (1 + growthRate / 100)
        currentExp = currentExp * (1 + expenseGrowth / 100)
      }
      const net = currentRev - currentExp
      cumulativeNet += net

      return {
        name,
        monthNum: i + 1,
        income: Math.round(currentRev),
        expenses: Math.round(currentExp),
        net: Math.round(net),
        cumulativeNet: Math.round(cumulativeNet),
        margin: currentRev > 0 ? (net / currentRev) * 100 : 0
      }
    })
  }, [baseRev, baseExp, growthRate, expenseGrowth])

  const totalForecastRev = forecastData.reduce((s, m) => s + m.income, 0)
  const totalForecastExp = forecastData.reduce((s, m) => s + m.expenses, 0)
  const totalForecastNet = totalForecastRev - totalForecastExp
  const finalMonthNet = forecastData[11].net

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-tabular tracking-tight">12-Month Rolling Forecast & Simulation</h1>
          <p className="text-xs text-slate-500">
            Compound trajectory modeling based on live run-rate and dynamic growth inputs
          </p>
        </div>
        <button 
          onClick={() => { setGrowthRate(8); setExpenseGrowth(3); setCustomBaseRev(null); setCustomBaseExp(null); }}
          className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw size={12} />
          <span>Reset to Live Run-Rate</span>
        </button>
      </div>

      {/* Control Sliders */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card p-4 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-slate-400">Monthly Revenue Growth</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">+{growthRate}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="30" 
            step="1"
            value={growthRate} 
            onChange={e => setGrowthRate(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
        </div>

        <div className="card p-4 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-mono text-slate-400">Monthly OpEx Growth</span>
            <span className="font-mono font-bold text-orange-600 dark:text-orange-400">+{expenseGrowth}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="20" 
            step="1"
            value={expenseGrowth} 
            onChange={e => setExpenseGrowth(Number(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer"
          />
        </div>

        <div className="card p-4">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Base Month Revenue</span>
          <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatINR(baseRev)}</span>
          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">Live Trailing Avg</span>
        </div>

        <div className="card p-4">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Base Month Expenses</span>
          <span className="text-lg font-mono font-bold text-orange-600 dark:text-orange-400">{formatINR(baseExp)}</span>
          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">Live Trailing Avg</span>
        </div>
      </div>

      {/* Summary KPI cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Projected 12M Inflow', val: formatCompact(totalForecastRev), col: '#10b981' },
          { label: 'Projected 12M Outflow', val: formatCompact(totalForecastExp), col: '#f97316' },
          { label: 'Cumulative Net Position', val: formatCompact(totalForecastNet), col: totalForecastNet >= 0 ? '#10b981' : '#f43f5e' },
          { label: 'Month 12 Exit Run-Rate', val: formatCompact(finalMonthNet), col: finalMonthNet >= 0 ? '#10b981' : '#f43f5e' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            <p className="text-lg font-mono font-semibold" style={{ color: s.col }}>{s.val}</p>
          </div>
        ))}
      </div>

      {/* Forecast Chart */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold mb-4">Projected 12-Month Financial Trajectory</h3>
        <AreaChart data={forecastData} />
      </div>

      {/* Rolling Projections Matrix Table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold">12-Month Rolling Projection Matrix</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-subtle)' }}>
                <th className="py-2.5 px-3">Timeline</th>
                <th className="py-2.5 px-3 text-right">Projected Inflow</th>
                <th className="py-2.5 px-3 text-right">Projected Outflow</th>
                <th className="py-2.5 px-3 text-right">Net Profit / (Loss)</th>
                <th className="py-2.5 px-3 text-right">Operating Margin</th>
                <th className="py-2.5 px-3 text-right">Cumulative Position</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {forecastData.map((d) => (
                <tr key={d.name} className="hover:opacity-90 transition-colors">
                  <td className="py-2.5 px-3 font-sans font-medium">{d.name}</td>
                  <td className="py-2.5 px-3 text-right font-medium text-emerald-600 dark:text-emerald-400">{formatINR(d.income)}</td>
                  <td className="py-2.5 px-3 text-right text-rose-600 dark:text-rose-400">{formatINR(d.expenses)}</td>
                  <td className={`py-2.5 px-3 text-right font-semibold ${d.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {formatINR(d.net)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-500">{d.margin.toFixed(1)}%</td>
                  <td className={`py-2.5 px-3 text-right font-semibold ${d.cumulativeNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {formatINR(d.cumulativeNet)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
