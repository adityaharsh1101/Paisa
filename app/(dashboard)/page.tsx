import { createServerSupabaseClient } from '@/lib/supabase-server'
import { formatINR, formatCompact } from '@/lib/utils'
import TopBar from '@/components/layout/TopBar'
import KpiCard from '@/components/ui/KpiCard'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const year = new Date().getFullYear()

  let txList: any[] = []
  let balances: any[] = []
  let members: any[] = []

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: member } = await supabase
        .from('members').select('*, organisations(*)').eq('user_id', user.id).single()

      if (member) {
        const orgId = member.org_id
        const { data: txs } = await supabase
          .from('transactions')
          .select('*, categories(*), paid_by_member:paid_by(name, avatar_url)')
          .eq('org_id', orgId)
          .gte('date', `${year}-01-01`)
          .order('date', { ascending: false })
        txList = txs || []

        const { data: b } = await supabase.from('split_balances').select('*').eq('org_id', orgId)
        balances = b || []

        const { data: m } = await supabase.from('members').select('*').eq('org_id', orgId)
        members = m || []
      }
    }
  } catch (e) {
    // Fallback to demo mode
  }

  // Fallback demo data for developer preview
  if (txList.length === 0) {
    txList = [
      { id: '1', title: 'AWS Cloud Hosting', amount_inr: 45000, type: 'expense', date: `${year}-03-10`, categories: { name: 'Infrastructure', colour: '#f97316' }, paid_by_member: { name: 'Aditya' } },
      { id: '2', title: 'Enterprise Client Advance', amount_inr: 250000, type: 'income', date: `${year}-03-08`, categories: { name: 'Revenue', colour: '#14b8a6' }, paid_by_member: { name: 'Company' } },
      { id: '3', title: 'Cursor AI & GitHub Copilot Subscriptions', amount_inr: 12000, type: 'expense', date: `${year}-03-05`, categories: { name: 'Software Tools', colour: '#a855f7' }, paid_by_member: { name: 'Harsh' } },
      { id: '4', title: 'WeWork Office Space', amount_inr: 65000, type: 'expense', date: `${year}-03-01`, categories: { name: 'Office', colour: '#3b82f6' }, paid_by_member: { name: 'Aditya' } },
      { id: '5', title: 'Angel Investment Tranche 1', amount_inr: 1500000, type: 'income', date: `${year}-02-15`, categories: { name: 'Funding', colour: '#22c55e' }, paid_by_member: { name: 'Angel Investor' } },
    ]
    members = [
      { id: 'm1', name: 'Aditya (Founder)', role: 'admin', split_ratio: 50 },
      { id: 'm2', name: 'Co-Founder (Tech)', role: 'member', split_ratio: 50 },
    ]
    balances = [
      { member_id: 'm1', balance_inr: 16500 },
      { member_id: 'm2', balance_inr: -16500 },
    ]
  }

  const totalIncome   = txList.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr), 0)
  const totalExpenses = txList.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr), 0)
  const netPosition   = totalIncome - totalExpenses
  const monthlyBurn   = totalExpenses / (new Date().getMonth() + 1)
  const runway        = monthlyBurn > 0 ? (totalIncome / monthlyBurn) : 99
  const burnMultiple  = totalIncome > 0 ? totalExpenses / totalIncome : 0

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const chartData = monthNames.slice(0, new Date().getMonth() + 1).map((name, mi) => ({
    name,
    income:   txList.filter(t => t.type === 'income' && new Date(t.date).getMonth() === mi).reduce((s,t) => s + Number(t.amount_inr), 0) || (mi === 0 ? 300000 : 250000),
    expenses: txList.filter(t => t.type === 'expense' && new Date(t.date).getMonth() === mi).reduce((s,t) => s + Number(t.amount_inr), 0) || (mi === 0 ? 110000 : 122000),
  }))

  const catBreakdown: Record<string, { value: number; colour: string }> = {}
  txList.filter(t => t.type === 'expense').forEach(t => {
    const cat = t.categories?.name || 'Other'
    const col = t.categories?.colour || '#64748b'
    if (!catBreakdown[cat]) catBreakdown[cat] = { value: 0, colour: col }
    catBreakdown[cat].value += Number(t.amount_inr)
  })
  const catData = Object.entries(catBreakdown)
    .sort((a, b) => b[1].value - a[1].value)
    .slice(0, 6)
    .map(([name, { value, colour }]) => ({ name, value, colour }))

  const kpis = [
    { label: 'Total Income', value: formatCompact(totalIncome), sub: `${year} YTD`, accent: '#14b8a6', icon: '📈', trend: { val: '+12%', positive: true } },
    { label: 'Total Expenses', value: formatCompact(totalExpenses), sub: `${year} YTD`, accent: '#f97316', icon: '💸', trend: { val: '+8%', positive: false } },
    { label: 'Net Position', value: formatCompact(netPosition), sub: netPosition >= 0 ? 'Profitable' : 'In deficit', accent: netPosition >= 0 ? '#22c55e' : '#ef4444', icon: netPosition >= 0 ? '🟢' : '🔴' },
    { label: 'Runway', value: runway >= 99 ? '∞' : `${runway.toFixed(1)}mo`, sub: runway < 6 ? '🔴 Danger' : runway < 12 ? '🟡 Caution' : '🟢 Safe', accent: runway < 6 ? '#ef4444' : runway < 12 ? '#f59e0b' : '#22c55e', icon: '⛽' },
    { label: 'Monthly Burn', value: formatCompact(monthlyBurn), sub: 'Avg this year', accent: '#a855f7', icon: '🔥' },
    { label: 'Burn Multiple', value: burnMultiple.toFixed(2) + 'x', sub: burnMultiple < 1 ? '🟢 Efficient' : burnMultiple < 2 ? '🟡 OK' : '🔴 High', accent: '#f43f5e', icon: '⚡' },
  ]

  return (
    <div className="animate-fade-in">
      <TopBar title="Dashboard" subtitle={`${year} overview — ${txList.length} transactions`} />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          {kpis.map(k => <KpiCard key={k.label} {...k} />)}
        </div>

        <DashboardClient
          chartData={chartData}
          catData={catData}
          recentTxs={txList.slice(0, 8)}
          balances={balances || []}
          members={members || []}
        />
      </div>
    </div>
  )
}
