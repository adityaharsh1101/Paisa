import { cn } from '@/lib/utils'
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: string; error?: string }
export default function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-xs font-medium text-slate-400">{label}</label>}
      <input {...props}
        className={cn('w-full px-3 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-all', className)}
        style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}
        onFocus={e => e.target.style.borderColor = '#f97316'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
