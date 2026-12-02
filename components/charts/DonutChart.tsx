'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCompact } from '@/lib/utils'

interface Props { data: { name: string; value: number; colour: string }[] }

export default function DonutChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={78}
          paddingAngle={2} dataKey="value" strokeWidth={0}>
          {data.map((entry, i) => <Cell key={i} fill={entry.colour} />)}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#171717', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11, fontFamily: 'var(--font-mono)' }}
          formatter={(v: number) => [formatCompact(v), 'Total']}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

