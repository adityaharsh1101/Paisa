import TopBar from '@/components/layout/TopBar'
import FundingClient from './FundingClient'

export default function FundingPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Funding & Cap Table Ledger" subtitle="Investment rounds, angel syndicates, valuations and dilution" />
      <FundingClient />
    </div>
  )
}
