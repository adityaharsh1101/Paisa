import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import TopBar from '@/components/layout/TopBar'
import TransactionsClient from './TransactionsClient'

export default async function TransactionsPage() {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
  if (!member) redirect('/onboarding')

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

  return (
    <div className="animate-fade-in">
      <TopBar title="Transactions" subtitle="All income and expenses" />
      <TransactionsClient
        initialTxs={txRes.data || []}
        categories={catRes.data || []}
        members={memberRes.data || []}
        fxRates={fxRes.data || []}
        orgId={member.org_id}
        currentMemberId={member.id}
        currentRole={member.role}
      />
    </div>
  )
}
