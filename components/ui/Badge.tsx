import { cn } from '@/lib/utils'

interface BadgeProps { 
  label: string
  variant?: 'income' | 'expense' | 'pending' | 'confirmed' | 'disputed' | 'default' 
}

const VARIANTS = {
  income:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  expense:   'bg-rose-500/10 text-rose-400 border-rose-500/20',
  pending:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
  confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  disputed:  'bg-rose-500/10 text-rose-400 border-rose-500/20',
  default:   'bg-white/[0.06] text-slate-400 border-white/[0.08]',
}

export default function Badge({ label, variant = 'default' }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold border',
      VARIANTS[variant] || VARIANTS.default
    )}>
      {label}
    </span>
  )
}

