import TopBar from '@/components/layout/TopBar'
import ReportsClient from './ReportsClient'

export default function ReportsPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Reports" subtitle="P&L, breakdowns and multi-year financial comparator — Live Database" />
      <ReportsClient />
    </div>
  )
}
