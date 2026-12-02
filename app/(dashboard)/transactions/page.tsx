import TopBar from '@/components/layout/TopBar'
import TransactionsClient from './TransactionsClient'

export default function TransactionsPage() {
  return (
    <div className="animate-fade-in">
      <TopBar title="Master Log" subtitle="Comprehensive financial audit trail — Live Firebase Firestore" />
      <TransactionsClient />
    </div>
  )
}
