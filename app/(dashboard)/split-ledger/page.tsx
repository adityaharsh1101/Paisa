import { createServerSupabaseClient } from '@/lib/supabase-server'
import TopBar from '@/components/layout/TopBar'
import { formatINR, formatCompact } from '@/lib/utils'

export default async function SplitLedgerPage() {
  let balances: any[] = []
  let txs: any[] = []
  let members: any[] = []

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
      if (member) {
        const [balRes, txRes, memberRes] = await Promise.all([
          supabase.from('split_balances').select('*').eq('org_id', member.org_id),
          supabase.from('transactions')
            .select('*, categories(*), paid_by_member:paid_by(name), transaction_splits(*, member:member_id(name))')
            .eq('org_id', member.org_id).eq('type','expense')
            .order('date', { ascending: false }).limit(100),
          supabase.from('members').select('*').eq('org_id', member.org_id),
        ])
        if (balRes.data && balRes.data.length > 0) balances = balRes.data
        if (txRes.data && txRes.data.length > 0) txs = txRes.data
        if (memberRes.data && memberRes.data.length > 0) members = memberRes.data
      }
    }
  } catch (e) {
    // Dev fallback
  }

  if (balances.length === 0) {
    balances = [
      { member_id: 'm1', member_name: 'Aditya (Founder)', balance: 16500, total_paid: 110000, total_owed: 93500 },
      { member_id: 'm2', member_name: 'Co-Founder (Tech)', balance: -16500, total_paid: 77000, total_owed: 93500 }
    ]
    txs = [
      { id: '1', description: 'AWS Infrastructure', amount_inr: 45000, date: '2026-03-10', categories: { name: 'Infrastructure', icon: '☁️' }, paid_by_member: { name: 'Aditya' }, split_type: '50/50 Equal', transaction_splits: [{ id: 's1', share_amount: 22500, share_pct: 50, member: { name: 'Aditya' } }, { id: 's2', share_amount: 22500, share_pct: 50, member: { name: 'Co-Founder' } }] },
      { id: '2', description: 'GitHub Enterprise & Tooling', amount_inr: 12000, date: '2026-03-05', categories: { name: 'Tools', icon: '💻' }, paid_by_member: { name: 'Co-Founder' }, split_type: '50/50 Equal', transaction_splits: [{ id: 's3', share_amount: 6000, share_pct: 50, member: { name: 'Aditya' } }, { id: 's4', share_amount: 6000, share_pct: 50, member: { name: 'Co-Founder' } }] },
      { id: '3', description: 'WeWork Hot Desks', amount_inr: 65000, date: '2026-03-01', categories: { name: 'Office', icon: '🏢' }, paid_by_member: { name: 'Aditya' }, split_type: '50/50 Equal', transaction_splits: [{ id: 's5', share_amount: 32500, share_pct: 50, member: { name: 'Aditya' } }, { id: 's6', share_amount: 32500, share_pct: 50, member: { name: 'Co-Founder' } }] }
    ]
  }

  const totalExpenses = txs.reduce((s, t) => s + Number(t.amount_inr), 0)

  return (
    <div className="animate-fade-in">
      <TopBar title="Split Ledger" subtitle="Who paid what, who owes whom" />
      <div className="p-6 space-y-5">

        {/* Balance cards */}
        <div className="grid grid-cols-2 gap-4">
          {balances.map((b: any) => {
            const bal = Number(b.balance)
            const owes = bal < 0
            return (
              <div key={b.member_id} className="card p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -translate-y-10 translate-x-10"
                  style={{ background: `radial-gradient(circle, ${owes ? '#ef4444' : '#22c55e'}, transparent 70%)` }} />
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Balance</p>
                    <p className="text-lg font-bold text-white">{b.member_name}</p>
                  </div>
                  <div className={`text-3xl font-mono font-bold ${owes ? 'text-red-400' : 'text-emerald-400'}`}>
                    {bal >= 0 ? '+' : ''}{formatCompact(bal)}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Total Paid', value: formatCompact(Number(b.total_paid)), col: '#94a3b8' },
                    { label: 'Share Owed', value: formatCompact(Number(b.total_owed)), col: '#94a3b8' },
                  ].map(s => (
                    <div key={s.label} className="p-3 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
                      <p className="text-xs text-slate-500 mb-0.5">{s.label}</p>
                      <p className="text-sm font-mono font-bold text-white">{s.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-hover)' }}>
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (Number(b.total_paid) / Math.max(totalExpenses, 1)) * 100)}%`,
                      background: owes ? '#ef4444' : '#22c55e',
                    }} />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {((Number(b.total_paid) / Math.max(totalExpenses, 1)) * 100).toFixed(1)}% of total expenses paid
                </p>
                {owes
                  ? <p className="text-xs text-red-400 mt-2 font-medium">↑ Owes {formatCompact(Math.abs(bal))} back to team</p>
                  : <p className="text-xs text-emerald-400 mt-2 font-medium">✓ Overpaid by {formatCompact(bal)} — is owed back</p>
                }
              </div>
            )
          })}
        </div>

        {/* All-time summary */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Expenses', value: formatCompact(totalExpenses), col: '#f97316' },
            { label: 'Total Transactions', value: txs.length.toString(), col: '#a855f7' },
            { label: 'Net Balance Diff', value: formatCompact(Math.abs(balances.reduce((s: number, b: any) => s + Number(b.balance), 0))), col: '#fbbf24' },
          ].map(s => (
            <div key={s.label} className="card px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-400">{s.label}</span>
              <span className="text-sm font-mono font-bold" style={{ color: s.col }}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Transaction splits table */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h3 className="text-sm font-semibold text-white">Expense Transactions with Splits</h3>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {txs.slice(0, 50).map((tx: any) => (
              <div key={tx.id} className="px-5 py-3 hover:bg-white/5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-base">{tx.categories?.icon || '💸'}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{tx.description || tx.categories?.name || 'Expense'}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(tx.date).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}
                        {' · '}Paid by {tx.paid_by_member?.name || '—'}
                        {' · '}{tx.split_type}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-white">{formatCompact(Number(tx.amount_inr))}</span>
                </div>
                {tx.transaction_splits?.length > 0 && (
                  <div className="flex gap-2 ml-9">
                    {tx.transaction_splits.map((split: any) => (
                      <span key={split.id} className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--bg-hover)', color: '#94a3b8' }}>
                        {split.member?.name}: {formatCompact(Number(split.share_amount))} ({split.share_pct}%)
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
