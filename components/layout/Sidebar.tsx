"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ArrowLeftRight, BarChart3, Scale, Users, Settings, LogOut, Zap } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/",             icon: LayoutDashboard, label: "Dashboard" },
  { href: "/transactions", icon: ArrowLeftRight,  label: "Transactions" },
  { href: "/reports",      icon: BarChart3,        label: "Reports" },
  { href: "/split-ledger", icon: Scale,            label: "Split Ledger" },
  { href: "/team",         icon: Users,            label: "Team" },
  { href: "/settings",     icon: Settings,         label: "Settings" },
]

export default function Sidebar({ orgName }: { orgName: string }) {
  const pathname = usePathname()
  const router   = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 flex flex-col z-50"
      style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}>
      <div className="px-5 py-5 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
            style={{ background: "linear-gradient(135deg, #f97316, #fbbf24)" }}>₹</div>
          <div>
            <div className="font-bold text-sm gradient-text">Paisa</div>
            <div className="text-xs text-slate-500 truncate max-w-[120px]">{orgName}</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
          return (
            <Link key={href} href={href}
              className={cn("flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active ? "text-white" : "text-slate-400 hover:text-slate-200 hover:bg-white/5")}
              style={active ? { background: "linear-gradient(135deg, rgba(249,115,22,0.15), rgba(234,88,12,0.1))", borderLeft: "2px solid #f97316", paddingLeft: "10px" } : {}}>
              <Icon size={16} style={active ? { color: "#f97316" } : {}} />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="mx-3 mb-3 p-3 rounded-xl"
        style={{ background: "linear-gradient(135deg, rgba(249,115,22,0.1), rgba(168,85,247,0.1))", border: "1px solid rgba(249,115,22,0.2)" }}>
        <div className="flex items-center gap-2 mb-1">
          <Zap size={12} style={{ color: "#f97316" }} />
          <span className="text-xs font-semibold" style={{ color: "#f97316" }}>Free Plan</span>
        </div>
        <p className="text-xs text-slate-400">Upgrade for unlimited transactions</p>
      </div>
      <div className="px-3 pb-4 border-t pt-3" style={{ borderColor: "var(--border)" }}>
        <button onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all w-full">
          <LogOut size={16} />Sign out
        </button>
      </div>
    </aside>
  )
}
