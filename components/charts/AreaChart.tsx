'use client'
import { AreaChart as ReArea, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCompact } from '@/lib/utils'

interface Props { data: { name: string; income: number; expenses: number }[] }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-xs">
      <p className="text-slate-400 mb-1.5 font-mono text-[10px] uppercase tracking-wider">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-300 capitalize text-xs">{p.name}:</span>
          <span className="text-white font-mono font-semibold text-xs ml-auto pl-2">{formatCompact(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function AreaChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ReArea data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenses" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#f97316" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={formatCompact} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="income"   stroke="#10b981" strokeWidth={1.5} fill="url(#income)" />
        <Area type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={1.5} fill="url(#expenses)" />
      </ReArea>
    </ResponsiveContainer>
  )
}

