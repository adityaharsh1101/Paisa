import { createServerSupabaseClient } from '@/lib/supabase-server'
import TopBar from '@/components/layout/TopBar'
import TeamClient from './TeamClient'

export default async function TeamPage() {
  let members: any[] = []
  let invitations: any[] = []
  let currentMember: any = { id: 'm1', name: 'Aditya (Founder)', role: 'admin', split_ratio: 50 }
  let orgId = 'org-dev-labs'

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
      if (member) {
        currentMember = member
        orgId = member.org_id

        const [memberRes, inviteRes] = await Promise.all([
          supabase.from('members').select('*').eq('org_id', member.org_id).order('created_at'),
          supabase.from('invitations').select('*').eq('org_id', member.org_id).is('accepted_at', null).order('created_at', { ascending: false }),
        ])
        if (memberRes.data && memberRes.data.length > 0) members = memberRes.data
        if (inviteRes.data && inviteRes.data.length > 0) invitations = inviteRes.data
      }
    }
  } catch (e) {
    // Dev fallback
  }

  if (members.length === 0) {
    members = [
      { id: 'm1', name: 'Aditya (Founder)', role: 'admin', split_ratio: 50, email: 'aditya@startup.com' },
      { id: 'm2', name: 'Co-Founder (Tech)', role: 'member', split_ratio: 50, email: 'tech@startup.com' }
    ]
    invitations = [
      { id: 'inv1', email: 'designer@startup.com', role: 'member', split_ratio: 0, created_at: '2026-03-01' }
    ]
  }

  return (
    <div className="animate-fade-in">
      <TopBar title="Team" subtitle="Manage members and access" />
      <TeamClient
        members={members}
        invitations={invitations}
        currentMember={currentMember}
        orgId={orgId}
      />
    </div>
  )
}
