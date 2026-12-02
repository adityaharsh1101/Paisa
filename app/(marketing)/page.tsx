'use client'

import Link from 'next/link'
import { ArrowRight, Check, Shield, FileSpreadsheet, Activity, Scale, TrendingUp, Landmark, ExternalLink } from 'lucide-react'
import { formatCompact, formatINR } from '@/lib/utils'

export default function LandingPage() {
  const year = new Date().getFullYear()

  return (
    <div className="space-y-24 py-12 px-6 max-w-6xl mx-auto animate-fade-in">
      {/* 1. HERO SECTION */}
      <section className="space-y-8 pt-6 pb-12 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded border text-[11px] font-mono" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          <span className="text-slate-700 dark:text-slate-300 font-semibold">[ RELEASE 2.4 // TELEMETRY ENGINE ]</span>
          <span className="text-slate-400">· FIRESTORE SYNCED</span>
        </div>

        <div className="space-y-4 max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight uppercase leading-[1.05] font-tabular">
            Financial OS for High-Conviction Founders
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Paisa tracks operational burn, resolves 50/50 founder split balances, models 12-month rolling runways, and compiles audit-grade multi-sheet Excel models with zero ambiguity.
          </p>
        </div>

        {/* Action Row */}
        <div className="flex items-center gap-4 flex-wrap pt-2">
          <Link
            href="/dashboard"
            className="btn-primary px-6 py-3 text-xs font-mono font-bold flex items-center gap-2 shadow-sm"
          >
            <span>Launch Financial Workspace</span>
            <ArrowRight size={14} />
          </Link>
          <Link
            href="/about"
            className="btn-secondary px-5 py-3 text-xs font-mono font-medium flex items-center gap-2"
          >
            <span>Read Architecture Manifesto</span>
          </Link>
        </div>

        {/* Live Telemetry Preview Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6">
          {[
            { tag: '01 // SPLIT POOL', label: 'Founder Parity', val: '50/50 Auto-Balance', sub: 'Real-time cash settlement' },
            { tag: '02 // RUNWAY', label: 'Burn Multiple', val: '< 1.0x Target', sub: 'Capital efficiency tracking' },
            { tag: '03 // FORECAST', label: '12M Rolling Simulation', val: 'Compound MoM', sub: 'Dynamic runway projection' },
            { tag: '04 // EXPORT', label: 'Multi-Sheet Model', val: '.xlsx Native', sub: '7-Sheet Soulamore structure' },
          ].map((card) => (
            <div key={card.tag} className="card p-4 space-y-1">
              <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 block font-semibold">{card.tag}</span>
              <p className="text-sm font-mono font-bold text-slate-900 dark:text-slate-100">{card.val}</p>
              <p className="text-[11px] text-slate-500">{card.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. CORE ARCHITECTURE BENTO GRID */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Core Subsystems</span>
            <h2 className="text-2xl font-bold tracking-tight mt-1">Built to Replace Fragmented Spreadsheets</h2>
          </div>
          <Link href="/about" className="text-xs font-mono text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 flex items-center gap-1">
            <span>System Spec</span>
            <ExternalLink size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Split Ledger (Large 2-col) */}
          <div className="md:col-span-2 card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale size={16} className="text-orange-500" />
                <h3 className="text-sm font-semibold">Founder Split Ledger & Settlement Pool</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                SUBSYSTEM / 01
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
              Co-founders often pay for servers, legal filings, and tooling out-of-pocket. Paisa aggregates every line item against your agreed split ratios and computes the exact settlement needed to achieve zero balance.
            </p>

            <div className="p-4 rounded-xl border space-y-3 font-mono text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
              <div className="flex justify-between text-slate-400 text-[10px]">
                <span>FOUNDER ALLOCATION</span>
                <span>CALCULATED PARITY</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Aditya (Founder) — 50%</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">+₹16,500 (Owed back)</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Co-Founder (Tech) — 50%</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold">-₹16,500 (Owed to pool)</span>
              </div>
            </div>
          </div>

          {/* Card 2: Health Ratios */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-emerald-500" />
                <h3 className="text-sm font-semibold">Unit Economics</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                SUBSYSTEM / 02
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Real-time evaluation against institutional benchmarks. No vanity metrics.
            </p>
            <div className="space-y-2 font-mono text-xs pt-2">
              <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="text-slate-500">Burn Multiple</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">0.45x (Efficient)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="text-slate-500">LTV / CAC</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">3.8x (Strong)</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">CAC Payback</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">4.2 Months</span>
              </div>
            </div>
          </div>

          {/* Card 3: 12M Forecast */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-blue-500" />
                <h3 className="text-sm font-semibold">12-Month Runway Simulator</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                SUBSYSTEM / 03
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Test compounding revenue scenarios and cost inflation against cash balances.
            </p>
            <div className="p-3 rounded-lg border font-mono text-[11px] text-slate-600 dark:text-slate-300" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
              <code>f(t) = Rev(0) × (1 + g)^t - Exp(0) × (1 + i)^t</code>
            </div>
          </div>

          {/* Card 4: Excel Model Export (2-col) */}
          <div className="md:col-span-2 card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet size={16} className="text-emerald-500" />
                <h3 className="text-sm font-semibold">One-Click Multi-Sheet Excel Generation</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                SUBSYSTEM / 04
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
              Investors and auditors demand clean `.xlsx` workbooks. Paisa compiles your entire cloud ledger into the 7-sheet Soulamore financial architecture with one click.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10px]">
              {['Settings', 'Master Log', 'P&L Statement', 'Split Ledger', 'Health Ratios', '12M Forecast', 'Funding Log'].map(sheet => (
                <span key={sheet} className="px-2.5 py-1 rounded border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}>
                  📄 {sheet}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPARISON TABLE */}
      <section className="space-y-6 pt-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Deterministic Accounting</span>
          <h2 className="text-xl font-bold tracking-tight mt-1">Spreadsheet Drift vs. Paisa Financial OS</h2>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border)', background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>
                <th className="py-3 px-4">Financial Workflow</th>
                <th className="py-3 px-4">Manual Excel / Sheets</th>
                <th className="py-3 px-4 text-orange-600 dark:text-orange-400">Paisa Cloud OS</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              <tr>
                <td className="py-3 px-4 font-sans font-medium">Founder Expense Reconciliation</td>
                <td className="py-3 px-4 text-slate-400">Manual copy-paste receipts and broken formulas</td>
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">Live 50/50 pool with instant settlement parity</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-medium">Multi-Currency Conversions</td>
                <td className="py-3 px-4 text-slate-400">Static hardcoded conversion rates</td>
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">Automatic USD/EUR/GBP to INR normalization</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-medium">Cap Table Dilution & Tranches</td>
                <td className="py-3 px-4 text-slate-400">Disconnected tabs with missing post-money math</td>
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">Integrated funding log with valuation metrics</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-medium">Investor Due Diligence</td>
                <td className="py-3 px-4 text-slate-400">Hours spent cleaning up cell formatting</td>
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">1-click deterministic .xlsx workbook export</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. CALL TO ACTION SECTION */}
      <section className="card p-10 text-center space-y-6 border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="max-w-xl mx-auto space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-orange-600 dark:text-orange-400 font-bold">
            READY TO INITIALIZE
          </span>
          <h2 className="text-3xl font-bold tracking-tight uppercase font-tabular">
            Take Control of Your Startup Runway
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Free to start for pre-seed and seed teams. Powered by Firebase cloud persistence.
          </p>
        </div>

        <div className="flex justify-center items-center gap-3">
          <Link
            href="/dashboard"
            className="btn-primary px-8 py-3.5 text-xs font-mono font-bold flex items-center gap-2 shadow-sm"
          >
            <span>Enter Financial Workspace</span>
            <ArrowRight size={14} />
          </Link>
          <Link
            href="/contact"
            className="btn-secondary px-6 py-3.5 text-xs font-mono font-medium"
          >
            <span>Contact Founders</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
