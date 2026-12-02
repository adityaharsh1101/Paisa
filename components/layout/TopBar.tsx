'use client'
import { useState, useEffect } from 'react'
import { Bell, Plus, Sun, Moon, Download } from 'lucide-react'
import { exportLivePaisaWorkbook, downloadPaisaWorkbook } from '@/lib/export-excel'
import { toast } from 'sonner'

interface TopBarProps { 
  title: string
  subtitle?: string
  action?: { label: string; onClick: () => void }
  exportData?: any 
}

export default function TopBar({ title, subtitle, action, exportData }: TopBarProps) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('paisa_theme')
    if (saved === 'dark') {
      setIsDark(true)
      document.documentElement.classList.add('dark')
    } else {
      setIsDark(false)
      document.documentElement.classList.remove('dark')
    }
  }, [])

  function toggleTheme() {
    if (isDark) {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('paisa_theme', 'light')
      setIsDark(false)
      toast.info('Switched to Day Theme')
    } else {
      document.documentElement.classList.add('dark')
      localStorage.setItem('paisa_theme', 'dark')
      setIsDark(true)
      toast.info('Switched to Night Theme')
    }
  }

  async function handleExport() {
    try {
      toast.loading('Generating live Excel workbook from Firestore...')
      const year = new Date().getFullYear()
      await exportLivePaisaWorkbook('org-paisa-default', `Paisa_Soulamore_Finances_${year}.xlsx`)
      toast.dismiss()
      toast.success('Downloaded live multi-sheet Excel model (.xlsx)')
    } catch (e) {
      toast.dismiss()
      toast.error('Could not generate Excel file')
    }
  }

  return (
    <header 
      className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 transition-colors"
      style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}
    >
      <div>
        <h1 className="text-base font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>{title}</h1>
        {subtitle && <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        {/* Day / Night Toggle */}
        <button 
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all"
          style={{ 
            background: 'var(--bg-hover)', 
            border: '1px solid var(--border)',
            color: 'var(--text-primary)'
          }}
          title={isDark ? 'Switch to Day Theme' : 'Switch to Night Theme'}
        >
          {isDark ? <Sun size={13} className="text-amber-400" /> : <Moon size={13} className="text-slate-600" />}
          <span className="text-[11px] font-mono">{isDark ? 'Day' : 'Night'}</span>
        </button>

        {/* Download Excel Model */}
        <button 
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          style={{ 
            background: 'var(--bg-hover)', 
            border: '1px solid var(--border)',
            color: 'var(--text-primary)'
          }}
          title="Download Multi-Sheet Financial Model"
        >
          <Download size={13} />
          <span className="text-[11px] font-mono">Export .xlsx</span>
        </button>

        <button 
          aria-label="Notifications"
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all" 
          style={{ 
            background: 'var(--bg-hover)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)'
          }}
        >
          <Bell size={14} />
        </button>

        {action && (
          <button 
            onClick={action.onClick} 
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-primary"
          >
            <Plus size={13} strokeWidth={2.5} />
            <span>{action.label}</span>
          </button>
        )}
      </div>
    </header>
  )
}


