import TopBar from '@/components/layout/TopBar'
import SplitLedgerClient from './SplitLedgerClient'

export default function SplitLedgerPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Split Ledger" subtitle="Founder split balances & expense allocations — Live Engine" />
      <SplitLedgerClient />
    </div>
  )
}
