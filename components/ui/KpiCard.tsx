interface KpiCardProps {
  label: string
  value: string
  sub?: string
  trend?: { val: string; positive: boolean }
  accent?: string
  icon?: React.ReactNode
}
export default function KpiCard({ label, value, sub, trend, accent = '#f97316', icon }: KpiCardProps) {
  return (
    <div className="card card-hover p-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -translate-y-8 translate-x-8"
        style={{ background: `radial-gradient(circle, ${accent}, transparent 70%)` }} />
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</span>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <div className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-space-mono)' }}>{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
      {trend && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend.positive ? 'text-emerald-400' : 'text-red-400'}`}>
          <span>{trend.positive ? '↑' : '↓'}</span>
          <span>{trend.val}</span>
        </div>
      )}
    </div>
  )
}
