'use client'

import { useState, useEffect, Fragment } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sun, Moon, ArrowRight, ShieldCheck, Terminal, Activity } from 'lucide-react'
import { toast } from 'sonner'
import { ECOSYSTEM_REGISTRY, fetchLiveEcosystem, getOperatorNotice } from '@/lib/ecosystem.generated'

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false)
  const [ecosystem, setEcosystem] = useState(ECOSYSTEM_REGISTRY)
  const pathname = usePathname()

  useEffect(() => {
    fetchLiveEcosystem().then(setEcosystem)
  }, [])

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

  const NAV_LINKS = [
    { href: '/', label: 'Overview' },
    { href: '/about', label: 'About & Manifesto' },
    { href: '/contact', label: 'Contact' },
  ]

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* Top Telemetry Header */}
      <header className="sticky top-0 z-50 border-b backdrop-blur-md transition-colors" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand Mark */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-orange-600/15 border border-orange-500/25 flex items-center justify-center text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
              ₹
            </div>
            <div>
              <span className="font-mono text-xs font-bold tracking-widest block leading-none text-slate-900 dark:text-slate-100">
                PAISA <span className="text-[10px] text-orange-600 dark:text-orange-400 font-normal">// OS</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 leading-none">STARTUP FINANCES</span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map(link => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-mono transition-colors ${
                    active 
                      ? 'text-orange-600 dark:text-orange-400 font-semibold' 
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          {/* Right Action Stack */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle visual theme"
              className="p-2 rounded-lg border transition-all cursor-pointer"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
              title={isDark ? 'Switch to Day Theme' : 'Switch to Night Theme'}
            >
              {isDark ? <Sun size={13} className="text-amber-400" /> : <Moon size={13} className="text-slate-600" />}
            </button>

            <Link
              href="/login"
              className="text-xs font-mono text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hidden sm:inline-block px-2"
            >
              Sign In
            </Link>

            <Link
              href="/dashboard"
              className="btn-primary px-3.5 py-1.5 text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <span>Launch App</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Swiss Industrial Telemetry Footer */}
      <footer className="border-t py-12 px-6 mt-20" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>PAISA // FINANCIAL OS FOR CO-FOUNDERS</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-md leading-relaxed">
                Deterministic financial accounting, founder split settlements, and 12-month rolling runway forecasting. A product by HASHLILLY.
              </p>
            </div>

            <div className="flex items-center gap-6 font-mono text-xs text-slate-500">
              <Link href="/" className="hover:text-slate-900 dark:hover:text-slate-100">Overview</Link>
              <Link href="/about" className="hover:text-slate-900 dark:hover:text-slate-100">Manifesto</Link>
              <Link href="/contact" className="hover:text-slate-900 dark:hover:text-slate-100">Contact</Link>
              <Link href="/dashboard" className="text-orange-600 dark:text-orange-400 font-medium">Dashboard →</Link>
            </div>
          </div>

          {/* Hashlilly Legal Entity Disclosure */}
          <div className="pt-8 border-t space-y-4 font-mono text-[10px] text-slate-500 dark:text-slate-400" style={{ borderColor: 'var(--border)' }}>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 tracking-tight">
              {getOperatorNotice('Paisa')}
            </div>
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[10px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Ecosystem ({ecosystem.projects.length}):</span>
              {ecosystem.projects.map((p, idx) => (
                <Fragment key={p.id}>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-orange-600 dark:hover:text-orange-400 underline">
                    {p.name}
                  </a>
                  {idx < ecosystem.projects.length - 1 && <span>·</span>}
                </Fragment>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] leading-relaxed">
              <div className="space-y-1">
                <p><span className="font-semibold text-slate-700 dark:text-slate-300">{ecosystem.legalEntity.name}</span> | CIN: {ecosystem.legalEntity.cin} | Reg No: {ecosystem.legalEntity.udyam}</p>
                <p>Registered Address: {ecosystem.legalEntity.address}</p>
              </div>
              <div className="md:text-right space-y-1">
                <p>Grievance Officer: <a href={`mailto:${ecosystem.legalEntity.grievanceEmail}`} className="underline hover:text-orange-600 dark:hover:text-orange-400">{ecosystem.legalEntity.grievanceEmail}</a></p>
                <p className="text-slate-400 dark:text-slate-500">{ecosystem.legalEntity.mission}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between pt-4 border-t text-[9px] text-slate-400 dark:text-slate-500" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-4">
                <span>SYSTEM: PAISA // OS v2.4</span>
                <span>ENGINE: CLOUD FIRESTORE</span>
                <span>REGION: ASIA-SOUTH1</span>
              </div>
              <div>HASHLILLY PRODUCT ECOSYSTEM</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
