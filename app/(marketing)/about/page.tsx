'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle2, Terminal, ShieldAlert, Cpu } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="space-y-16 py-12 px-6 max-w-4xl mx-auto animate-fade-in">
      {/* Page Header */}
      <section className="space-y-4 border-b pb-8" style={{ borderColor: 'var(--border)' }}>
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded text-[10px] font-mono" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
          <span className="text-orange-600 dark:text-orange-400 font-bold">[ SYSTEM MANIFESTO // 01 ]</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight uppercase leading-tight font-tabular">
          Why Paisa Exists
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
          Startups rarely fail because of bad code. They fail when co-founders lose visibility into real cash burn, dispute out-of-pocket expenses, or rely on fragile spreadsheets with broken cell references.
        </p>
      </section>

      {/* The Origin Story */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold tracking-tight uppercase font-mono text-slate-900 dark:text-slate-100">
          The Origin: From Soulamore to Paisa
        </h2>
        <div className="space-y-4 text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <p>
            Paisa began as the internal financial operating model for <strong className="text-slate-900 dark:text-slate-100 font-semibold">Soulamore</strong>. Like most early-stage startups, we started with a multi-tab Excel workbook tracking founder card swipes, AWS bills, enterprise client advances, and angel investments.
          </p>
          <p>
            As transaction frequency grew, spreadsheets introduced three critical friction points:
          </p>
          <ul className="space-y-2 list-disc list-inside pl-2 text-slate-700 dark:text-slate-300 font-mono text-xs">
            <li><strong>Cap-Table Ambiguity:</strong> Who actually paid for which server and domain renewal out of pocket?</li>
            <li><strong>Broken Compound Forecasts:</strong> Manual copy-pasted formulas drifting over time.</li>
            <li><strong>Due-Diligence Overhead:</strong> Rebuilding the P&L from scratch every time an investor requested financials.</li>
          </ul>
          <p>
            We engineered Paisa to codify that exact dynamic financial model into software: an immutable transaction stream, automatic 50/50 founder balance resolution, live burn rate telemetry, and one-click export back to standard multi-sheet `.xlsx` files.
          </p>
        </div>
      </section>

      {/* Core Operating Principles */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold tracking-tight uppercase font-mono text-slate-900 dark:text-slate-100">
          Three Architectural Principles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card p-5 space-y-3">
            <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 font-bold block">PRINCIPLE / 01</span>
            <h3 className="text-sm font-semibold">Deterministic Accounting</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every expense belongs to an immutable ledger entry. Split shares are computed directly from transaction records rather than manual reconciliation meetings.
            </p>
          </div>

          <div className="card p-5 space-y-3">
            <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 font-bold block">PRINCIPLE / 02</span>
            <h3 className="text-sm font-semibold">Institutional Health Metrics</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Vanity metrics like gross GMV are secondary. We prioritize Burn Multiple (&lt; 1.0x), True Runway Months, and CAC Payback Periods.
            </p>
          </div>

          <div className="card p-5 space-y-3">
            <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 font-bold block">PRINCIPLE / 03</span>
            <h3 className="text-sm font-semibold">Zero Lock-In Export</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              You own your numbers. Download complete 7-sheet financial models in standard Excel format at any second.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="card p-8 border flex items-center justify-between flex-wrap gap-4" style={{ background: 'var(--bg-subtle)' }}>
        <div>
          <h3 className="text-base font-bold">Experience the Financial OS</h3>
          <p className="text-xs text-slate-500 mt-0.5">Explore the live interactive dashboard or contact the team.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/contact" className="btn-secondary px-4 py-2 text-xs font-mono">
            Contact
          </Link>
          <Link href="/dashboard" className="btn-primary px-5 py-2 text-xs font-mono flex items-center gap-1.5 shadow-sm">
            <span>Open Dashboard</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </section>
    </div>
  )
}
