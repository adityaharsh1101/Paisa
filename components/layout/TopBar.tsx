'use client'
import { Bell, Plus } from 'lucide-react'
interface TopBarProps { title: string; subtitle?: string; action?: { label: string; onClick: () => void } }
export default function TopBar({ title, subtitle, action }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4"
      style={{ background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)' }}>
      <div>
        <h1 className="text-lg font-bold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all" style={{ border: '1px solid var(--border)' }}>
          <Bell size={15} />
        </button>
        {action && (
          <button onClick={action.onClick} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
            <Plus size={14} />{action.label}
          </button>
        )}
      </div>
    </header>
  )
}
