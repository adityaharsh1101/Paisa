import Sidebar from '@/components/layout/Sidebar'
import { createServerSupabaseClient } from '@/lib/supabase-server'

// [DEV MODE]: Login lock bypassed for testing all features
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let orgName = 'Paisa Tech Labs (Dev Mode)'

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: member } = await supabase
        .from('members')
        .select('*, organisations(*)')
        .eq('user_id', user.id)
        .single()
      if (member?.organisations) {
        orgName = (member.organisations as any).name || orgName
      }
    }
  } catch (e) {
    // Graceful dev bypass fallback
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar orgName={orgName} />
      <main className="flex-1 ml-60 min-h-screen" style={{ background: 'var(--bg-base)' }}>
        {children}
      </main>
    </div>
  )
}
