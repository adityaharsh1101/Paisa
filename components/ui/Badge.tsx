import { cn } from '@/lib/utils'
interface BadgeProps { label: string; variant?: 'income' | 'expense' | 'pending' | 'confirmed' | 'disputed' | 'default' }
const VARIANTS = {
  income:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  expense:   'bg-red-500/10 text-red-400 border-red-500/20',
  pending:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
  confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  disputed:  'bg-red-500/10 text-red-400 border-red-500/20',
  default:   'bg-slate-500/10 text-slate-400 border-slate-500/20',
}
export default function Badge({ label, variant = 'default' }: BadgeProps) {
  return <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium border', VARIANTS[variant])}>{label}</span>
}
