import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import TopBar from '@/components/layout/TopBar'
import ReportsClient from './ReportsClient'

export default async function ReportsPage() {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
  if (!member) redirect('/onboarding')

  const { data: txs } = await supabase
    .from('transactions').select('*, categories(*)')
    .eq('org_id', member.org_id).order('date', { ascending: true })

  return (
    <div className="animate-fade-in">
      <TopBar title="Reports" subtitle="P&L, breakdowns and trends" />
      <ReportsClient txs={txs || []} />
    </div>
  )
}
