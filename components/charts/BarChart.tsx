'use client'
import { BarChart as ReBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { formatCompact } from '@/lib/utils'

interface Props { data: { name: string; value: number; colour?: string }[] }

export default function BarChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <ReBar data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={formatCompact} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#171717', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11, fontFamily: 'var(--font-mono)' }}
          labelStyle={{ color: '#94a3b8' }}
          formatter={(v: number) => [formatCompact(v), 'Amount']}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.colour || '#f97316'} fillOpacity={0.9} />
          ))}
        </Bar>
      </ReBar>
    </ResponsiveContainer>
  )
}

