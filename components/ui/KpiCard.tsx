import React from 'react'

interface KpiCardProps {
  label: string
  value: string
  sub?: string
  trend?: { val: string; positive: boolean }
  accent?: string
  icon?: React.ReactNode
}

export default function KpiCard({ label, value, sub, trend }: KpiCardProps) {
  return (
    <div className="card card-hover p-5 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
          {trend && (
            <span className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md font-semibold ${
              trend.positive 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}>
              {trend.positive ? '↑' : '↓'} {trend.val}
            </span>
          )}
        </div>
        <div className="text-2xl font-semibold tracking-tight text-white font-tabular mb-1">
          {value}
        </div>
      </div>
      {sub && (
        <div className="text-xs text-slate-400 mt-2 flex items-center gap-1.5 pt-2 border-t border-white/[0.04]">
          <span>{sub}</span>
        </div>
      )}
    </div>
  )
}
