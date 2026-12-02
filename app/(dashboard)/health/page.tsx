import TopBar from '@/components/layout/TopBar'
import HealthClient from './HealthClient'

export default function HealthPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Health Ratios & Unit Economics" subtitle="Key financial efficiency indicators & survival benchmarks" />
      <HealthClient />
    </div>
  )
}
