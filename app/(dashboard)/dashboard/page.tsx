import TopBar from '@/components/layout/TopBar'
import DashboardClient from '../DashboardClient'

export default function DashboardPage() {
  const year = new Date().getFullYear()

  return (
    <div className="animate-fade-in">
      <TopBar title="Dashboard" subtitle={`${year} Financial Overview — Live Cloud Database`} />
      <div className="p-6">
        <DashboardClient />
      </div>
    </div>
  )
}
