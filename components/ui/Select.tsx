import { cn } from '@/lib/utils'
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { label?: string; options: { value: string; label: string }[] }
export default function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-xs font-medium text-slate-400">{label}</label>}
      <select {...props}
        className={cn('w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none transition-all appearance-none', className)}
        style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}
