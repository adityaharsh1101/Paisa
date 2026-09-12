import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import TopBar from '@/components/layout/TopBar'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
  if (!member) redirect('/onboarding')

  const [orgRes, catRes, fxRes] = await Promise.all([
    supabase.from('organisations').select('*').eq('id', member.org_id).single(),
    supabase.from('categories').select('*').eq('org_id', member.org_id).order('type').order('name'),
    supabase.from('fx_rates').select('*').eq('org_id', member.org_id),
  ])

  return (
    <div className="animate-fade-in">
      <TopBar title="Settings" subtitle="Organisation, categories, FX rates" />
      <SettingsClient
        org={orgRes.data}
        categories={catRes.data || []}
        fxRates={fxRes.data || []}
        orgId={member.org_id}
        isOwner={member.role === 'owner'}
      />
    </div>
  )
}
