"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  BarChart3, 
  Scale, 
  Activity, 
  TrendingUp, 
  Landmark, 
  Users, 
  Settings, 
  LogOut,
  FileSpreadsheet
} from "lucide-react"
import { cn } from "@/lib/utils"
import { exportLivePaisaWorkbook, downloadPaisaWorkbook } from "@/lib/export-excel"
import { toast } from "sonner"

const NAV = [
  { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard" },
  { href: "/transactions", icon: ArrowLeftRight,  label: "Master Log" },
  { href: "/reports",      icon: BarChart3,        label: "P&L & Analytics" },
  { href: "/split-ledger", icon: Scale,            label: "Split Ledger" },
  { href: "/health",       icon: Activity,         label: "Health Ratios" },
  { href: "/forecast",     icon: TrendingUp,       label: "12M Forecast" },
  { href: "/funding",      icon: Landmark,         label: "Funding Log" },
  { href: "/team",         icon: Users,            label: "Team & Cap" },
  { href: "/settings",     icon: Settings,         label: "Settings" },
]

export default function Sidebar({ orgName }: { orgName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  function handleSignOut() {
    try {
      localStorage.removeItem('paisa_user')
    } catch {}
    router.push("/login")
  }

  async function handleExport() {
    try {
      toast.loading('Generating live Excel workbook from Firestore...')
      const year = new Date().getFullYear()
      await exportLivePaisaWorkbook('org-paisa-default', `Paisa_Soulamore_Finances_${year}.xlsx`)
      toast.dismiss()
      toast.success('Downloaded live multi-sheet Excel model (.xlsx)')
    } catch {
      toast.dismiss()
      toast.error('Could not generate Excel file')
    }
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 flex flex-col z-50 select-none transition-colors"
      style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}>
      
      {/* Brand Header */}
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-orange-600/15 border border-orange-500/25 flex items-center justify-center text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
            ₹
          </div>
          <div>
            <div className="font-semibold text-sm tracking-tight leading-none mb-1" style={{ color: 'var(--text-primary)' }}>Paisa</div>
            <div className="text-[11px] font-mono truncate max-w-[125px] leading-none" style={{ color: 'var(--text-secondary)' }}>{orgName || 'Soulamore'}</div>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        <div className="px-3 pb-2 pt-1 text-[10px] font-mono font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Financial System
        </div>
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
          return (
            <Link key={href} href={href}
              className={cn("flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                active 
                  ? "bg-black/[0.06] dark:bg-white/[0.08] font-semibold border border-black/[0.08] dark:border-white/[0.08]" 
                  : "hover:bg-black/[0.04] dark:hover:bg-white/[0.04]")}
              style={{ color: active ? 'var(--text-primary)' : 'var(--text-secondary)' }}
            >
              <Icon size={14} className={active ? "text-orange-600 dark:text-orange-400" : ""} />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Download Excel Model Card */}
      <div className="mx-3 mb-2 p-3 rounded-lg border bg-black/[0.02] dark:bg-white/[0.02]" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-primary)' }}>Excel Workbook</span>
          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-500/20">
            AUTO-SYNC
          </span>
        </div>
        <p className="text-[10px] leading-tight mb-2" style={{ color: 'var(--text-secondary)' }}>
          Exact multi-sheet dynamic model matching your startup spreadsheet.
        </p>
        <button
          onClick={handleExport}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-all border"
          style={{ 
            background: 'var(--bg-surface)', 
            borderColor: 'var(--border)',
            color: 'var(--text-primary)'
          }}
        >
          <FileSpreadsheet size={12} className="text-emerald-600 dark:text-emerald-400" />
          <span>Export .xlsx</span>
        </button>
      </div>

      {/* Footer Exit */}
      <div className="px-3 pb-3 border-t pt-2.5" style={{ borderColor: "var(--border)" }}>
        <button onClick={handleSignOut}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-all w-full"
          style={{ color: 'var(--text-secondary)' }}>
          <LogOut size={13} />
          <span>Switch Profile / Sign out</span>
        </button>
      </div>
    </aside>
  )
}

