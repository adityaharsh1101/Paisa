import { createServerSupabaseClient } from '@/lib/supabase-server'
import TopBar from '@/components/layout/TopBar'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  let org: any = { id: 'org-dev-labs', name: 'Paisa Tech Labs (Dev Mode)', default_currency: 'INR', plan: 'pro' }
  let categories: any[] = [
    { id: 'c1', name: 'Infrastructure', type: 'expense', colour: '#f97316' },
    { id: 'c2', name: 'Revenue', type: 'income', colour: '#14b8a6' },
    { id: 'c3', name: 'Software Tools', type: 'expense', colour: '#a855f7' },
    { id: 'c4', name: 'Office', type: 'expense', colour: '#3b82f6' }
  ]
  let fxRates: any[] = [{ from_currency: 'USD', to_currency: 'INR', rate: 86.5 }]
  let orgId = 'org-dev-labs'
  let isOwner = true

  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: member } = await supabase.from('members').select('*').eq('user_id', user.id).single()
      if (member) {
        orgId = member.org_id
        isOwner = member.role === 'owner' || member.role === 'admin'

        const [orgRes, catRes, fxRes] = await Promise.all([
          supabase.from('organisations').select('*').eq('id', member.org_id).single(),
          supabase.from('categories').select('*').eq('org_id', member.org_id).order('type').order('name'),
          supabase.from('fx_rates').select('*').eq('org_id', member.org_id),
        ])
        if (orgRes.data) org = orgRes.data
        if (catRes.data && catRes.data.length > 0) categories = catRes.data
        if (fxRes.data && fxRes.data.length > 0) fxRates = fxRes.data
      }
    }
  } catch (e) {
    // Dev fallback
  }

  return (
    <div className="animate-fade-in">
      <TopBar title="Settings" subtitle="Organisation, categories, FX rates" />
      <SettingsClient
        org={org}
        categories={categories}
        fxRates={fxRates}
        orgId={orgId}
        isOwner={isOwner}
      />
    </div>
  )
}
