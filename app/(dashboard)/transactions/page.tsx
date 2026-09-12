import { createServerSupabaseClient } from '@/lib/supabase-server'
import TopBar from '@/components/layout/TopBar'
import TransactionsClient from './TransactionsClient'

export default async function TransactionsPage() {
  let initialTxs: any[] = []
  let categories: any[] = [
    { id: 'c1', name: 'Infrastructure', colour: '#f97316' },
    { id: 'c2', name: 'Revenue', colour: '#14b8a6' },
    { id: 'c3', name: 'Software Tools', colour: '#a855f7' },
    { id: 'c4', name: 'Office', colour: '#3b82f6' },
    { id: 'c5', name: 'Funding', colour: '#22c55e' }
  ]
  let members: any[] = [
    { id: 'm1', name: 'Aditya (Founder)', role: 'admin' },
    { id: 'm2', name: 'Co-Founder (Tech)', role: 'member' }
  ]
  let fxRates: any[] = [{ from_currency: 'USD', to_currency: 'INR', rate: 86.5 }]
  let orgId = 'org-dev-labs'
  let currentMemberId = 'm1'
  let currentRole = 'admin'

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
      if (member) {
        orgId = member.org_id
        currentMemberId = member.id
        currentRole = member.role

        const [txRes, catRes, memberRes, fxRes] = await Promise.all([
          supabase.from('transactions')
            .select('*, categories(*), paid_by_member:paid_by(id, name, avatar_url)')
            .eq('org_id', member.org_id)
            .order('date', { ascending: false })
            .limit(200),
          supabase.from('categories').select('*').eq('org_id', member.org_id).order('name'),
          supabase.from('members').select('*').eq('org_id', member.org_id),
          supabase.from('fx_rates').select('*').eq('org_id', member.org_id),
        ])

        if (txRes.data && txRes.data.length > 0) initialTxs = txRes.data
        if (catRes.data && catRes.data.length > 0) categories = catRes.data
        if (memberRes.data && memberRes.data.length > 0) members = memberRes.data
        if (fxRes.data && fxRes.data.length > 0) fxRates = fxRes.data
      }
    }
  } catch (e) {
    // Dev fallback
  }

  if (initialTxs.length === 0) {
    const year = new Date().getFullYear()
    initialTxs = [
      { id: '1', title: 'AWS Cloud Hosting', amount_inr: 45000, type: 'expense', date: `${year}-03-10`, categories: { name: 'Infrastructure', colour: '#f97316' }, paid_by_member: { id: 'm1', name: 'Aditya' } },
      { id: '2', title: 'Enterprise Client Advance', amount_inr: 250000, type: 'income', date: `${year}-03-08`, categories: { name: 'Revenue', colour: '#14b8a6' }, paid_by_member: { id: 'm1', name: 'Company' } },
      { id: '3', title: 'Cursor AI & GitHub Copilot Subscriptions', amount_inr: 12000, type: 'expense', date: `${year}-03-05`, categories: { name: 'Software Tools', colour: '#a855f7' }, paid_by_member: { id: 'm2', name: 'Harsh' } },
      { id: '4', title: 'WeWork Office Space', amount_inr: 65000, type: 'expense', date: `${year}-03-01`, categories: { name: 'Office', colour: '#3b82f6' }, paid_by_member: { id: 'm1', name: 'Aditya' } },
      { id: '5', title: 'Angel Investment Tranche 1', amount_inr: 1500000, type: 'income', date: `${year}-02-15`, categories: { name: 'Funding', colour: '#22c55e' }, paid_by_member: { id: 'm1', name: 'Angel Investor' } },
    ]
  }

  return (
    <div className="animate-fade-in">
      <TopBar title="Transactions" subtitle="All income and expenses" />
      <TransactionsClient
        initialTxs={initialTxs}
        categories={categories}
        members={members}
        fxRates={fxRates}
        orgId={orgId}
        currentMemberId={currentMemberId}
        currentRole={currentRole}
      />
    </div>
  )
}
