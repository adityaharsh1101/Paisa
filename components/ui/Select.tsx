import { cn } from '@/lib/utils'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { 
  label?: string
  options: { value: string; label: string }[] 
}

export default function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-[11px] font-medium text-slate-400">{label}</label>}
      <select 
        {...props}
        className={cn(
          'w-full px-3 py-2 rounded-lg text-sm text-white outline-none transition-all',
          'bg-neutral-900 border border-white/[0.08] focus:border-white/30 cursor-pointer',
          className
        )}
      >
        {options.map(o => <option key={o.value} value={o.value} className="bg-neutral-900 text-white">{o.label}</option>)}
      </select>
    </div>
  )
}

