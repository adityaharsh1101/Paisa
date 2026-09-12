import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import Sidebar from '@/components/layout/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Get or create org
  const { data: member } = await supabase
    .from('members')
    .select('*, organisations(*)')
    .eq('user_id', user.id)
    .single()

  if (!member) redirect('/onboarding')
  const org = member.organisations as any

  return (
    <div className="flex min-h-screen">
      <Sidebar orgName={org?.name || 'My Startup'} />
      <main className="flex-1 ml-60 min-h-screen" style={{ background: 'var(--bg-base)' }}>
        {children}
      </main>
    </div>
  )
}
