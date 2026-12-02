import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { 
  label?: string
  error?: string 
}

export default function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-[11px] font-medium text-slate-400">{label}</label>}
      <input 
        {...props}
        className={cn(
          'w-full px-3 py-2 rounded-lg text-sm text-white placeholder:text-slate-600 outline-none transition-all',
          'bg-white/[0.04] border border-white/[0.08] focus:border-white/30 focus:bg-white/[0.06]',
          className
        )}
      />
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  )
}

