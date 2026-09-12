import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { formatINR, formatCompact } from '@/lib/utils'
import TopBar from '@/components/layout/TopBar'
import KpiCard from '@/components/ui/KpiCard'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('members').select('*, organisations(*)').eq('user_id', user.id).single()
  if (!member) redirect('/onboarding')

  const orgId = member.org_id
  const year = new Date().getFullYear()

  // Fetch transactions for current year
  const { data: txs } = await supabase
    .from('transactions')
    .select('*, categories(*), paid_by_member:paid_by(name, avatar_url)')
    .eq('org_id', orgId)
    .gte('date', `${year}-01-01`)
    .order('date', { ascending: false })

  // Fetch splits for balance
  const { data: balances } = await supabase
    .from('split_balances').select('*').eq('org_id', orgId)

  // Fetch members
  const { data: members } = await supabase
    .from('members').select('*').eq('org_id', orgId)

  const txList = txs || []
  const totalIncome   = txList.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr), 0)
  const totalExpenses = txList.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr), 0)
  const netPosition   = totalIncome - totalExpenses
  const monthlyBurn   = totalExpenses / (new Date().getMonth() + 1)
  const runway        = monthlyBurn > 0 ? (totalIncome / monthlyBurn) : 99
  const burnMultiple  = totalIncome > 0 ? totalExpenses / totalIncome : 0

  // Monthly chart data
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const chartData = monthNames.slice(0, new Date().getMonth() + 1).map((name, mi) => ({
    name,
    income:   txList.filter(t => t.type === 'income' && new Date(t.date).getMonth() === mi).reduce((s,t) => s + Number(t.amount_inr), 0),
    expenses: txList.filter(t => t.type === 'expense' && new Date(t.date).getMonth() === mi).reduce((s,t) => s + Number(t.amount_inr), 0),
  }))

  // Category breakdown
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
        {/* KPI Grid */}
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
