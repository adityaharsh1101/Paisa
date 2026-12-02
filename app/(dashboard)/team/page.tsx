import TopBar from '@/components/layout/TopBar'
import TeamClient from './TeamClient'

export default function TeamPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Team & Cap Table" subtitle="Founders, member seats and equity allocation — Live Database" />
      <TeamClient />
    </div>
  )
}
