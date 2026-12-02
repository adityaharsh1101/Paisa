import TopBar from '@/components/layout/TopBar'
import ForecastClient from './ForecastClient'

export default function ForecastPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="12-Month Financial Forecast & Runway Simulator" subtitle="Rolling revenue, cost escalation and cash projection model" />
      <ForecastClient />
    </div>
  )
}
