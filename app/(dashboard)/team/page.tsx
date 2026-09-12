import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import TopBar from '@/components/layout/TopBar'
import TeamClient from './TeamClient'

export default async function TeamPage() {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
  if (!member) redirect('/onboarding')

  const [memberRes, inviteRes] = await Promise.all([
    supabase.from('members').select('*').eq('org_id', member.org_id).order('created_at'),
    supabase.from('invitations').select('*').eq('org_id', member.org_id).is('accepted_at', null).order('created_at', { ascending: false }),
  ])

  return (
    <div className="animate-fade-in">
      <TopBar title="Team" subtitle="Manage members and access" />
      <TeamClient
        members={memberRes.data || []}
        invitations={inviteRes.data || []}
        currentMember={member}
        orgId={member.org_id}
      />
    </div>
  )
}
