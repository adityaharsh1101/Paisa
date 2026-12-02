import TopBar from '@/components/layout/TopBar'
import SettingsClient from './SettingsClient'

export default function SettingsPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Settings" subtitle="Workspace identity, tax profile & category taxonomy — Live Database" />
      <SettingsClient />
    </div>
  )
}
