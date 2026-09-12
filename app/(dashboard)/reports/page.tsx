import { createServerSupabaseClient } from '@/lib/supabase-server'
import TopBar from '@/components/layout/TopBar'
import ReportsClient from './ReportsClient'

export default async function ReportsPage() {
  let txs: any[] = []

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
      if (member) {
        const { data: txList } = await supabase
          .from('transactions').select('*, categories(*)')
          .eq('org_id', member.org_id).order('date', { ascending: true })
        if (txList && txList.length > 0) txs = txList
      }
    }
  } catch (e) {
    // Dev fallback
  }

  if (txs.length === 0) {
    const year = new Date().getFullYear()
    txs = [
      { id: '1', title: 'AWS Cloud Hosting', amount_inr: 45000, type: 'expense', date: `${year}-01-10`, categories: { name: 'Infrastructure', colour: '#f97316' } },
      { id: '2', title: 'Client Retainer 1', amount_inr: 300000, type: 'income', date: `${year}-01-20`, categories: { name: 'Revenue', colour: '#14b8a6' } },
      { id: '3', title: 'Software Tools', amount_inr: 12000, type: 'expense', date: `${year}-02-05`, categories: { name: 'Software Tools', colour: '#a855f7' } },
      { id: '4', title: 'Enterprise Contract Q1', amount_inr: 450000, type: 'income', date: `${year}-02-28`, categories: { name: 'Revenue', colour: '#14b8a6' } },
      { id: '5', title: 'Marketing Ad Campaigns', amount_inr: 35000, type: 'expense', date: `${year}-03-01`, categories: { name: 'Marketing', colour: '#ec4899' } },
      { id: '6', title: 'Angel Investment', amount_inr: 1500000, type: 'income', date: `${year}-03-05`, categories: { name: 'Funding', colour: '#22c55e' } },
    ]
  }

  return (
    <div className="animate-fade-in">
      <TopBar title="Reports" subtitle="P&L, breakdowns and trends" />
      <ReportsClient txs={txs} />
    </div>
  )
}
