'use client'

import { useState, useEffect } from 'react'
import { ShieldAlert, TrendingUp, Users, DollarSign, CheckCircle2, AlertCircle, Edit3 } from 'lucide-react'
import { formatCompact, formatINR } from '@/lib/utils'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import { toast } from 'sonner'
import { 
  subscribeTransactions, 
  subscribeCompanySettings, 
  updateCompanySettings,
  TransactionDoc, 
  CompanySettingsDoc,
  initializeOrgIfNeeded
} from '@/lib/firestore-service'

export default function HealthClient() {
  const [txs, setTxs] = useState<TransactionDoc[]>([])
  const [settings, setSettings] = useState<CompanySettingsDoc | null>(null)
  const [openEdit, setOpenEdit] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    activeCustomers: '12',
    totalMarketingSpend: '150000',
    totalAcquiredCustomers: '8',
    targetRunwayMonths: '18'
  })

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsubTxs = subscribeTransactions('org-paisa-default', (data) => setTxs(data))
    const unsubSettings = subscribeCompanySettings('org-paisa-default', (data) => {
      if (data) {
        setSettings(data)
        setForm({
          activeCustomers: String(data.activeCustomers || 12),
          totalMarketingSpend: String(data.totalMarketingSpend || 150000),
          totalAcquiredCustomers: String(data.totalAcquiredCustomers || 8),
          targetRunwayMonths: String(data.targetRunwayMonths || 18)
        })
      }
    })
    return () => {
      unsubTxs()
      unsubSettings()
    }
  }, [])

  const currentMonthIdx = new Date().getMonth()
  const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const totalExpenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const monthlyBurn = totalExpenses / (currentMonthIdx + 1 || 1)
  const runwayMo = monthlyBurn > 0 ? (totalIncome / monthlyBurn) : (totalIncome > 0 ? 99 : 0)
  const burnMultiple = totalIncome > 0 ? (totalExpenses / totalIncome) : 0

  const activeCust = parseInt(form.activeCustomers) || 1
  const mktgSpend = parseFloat(form.totalMarketingSpend) || 1
  const acqCust = parseInt(form.totalAcquiredCustomers) || 1

  const cac = mktgSpend / (acqCust || 1)
  const ltv = totalIncome > 0 ? (totalIncome / activeCust) : 150000
  const ltvCacRatio = cac > 0 ? (ltv / cac) : 3.5
  const paybackMonths = ltv > 0 ? ((cac / (ltv / 12))) : 4.0

  const RATIOS = [
    {
      category: 'SURVIVAL & RUNWAY (LIVE DATABASE)',
      icon: ShieldAlert,
      items: [
        {
          name: 'Burn Multiple (Expenses ÷ Inflow)',
          val: burnMultiple > 0 ? `${burnMultiple.toFixed(2)}x` : '0.00x',
          benchmark: '< 1.0x (Capital Efficient)',
          status: burnMultiple < 1.0 ? 'Optimal' : burnMultiple < 2.0 ? 'Acceptable' : 'High Burn',
          statusColor: burnMultiple < 1.0 ? '#166534' : burnMultiple < 2.0 ? '#854d0e' : '#991b1b',
          statusBg: burnMultiple < 1.0 ? 'var(--pastel-green-bg)' : 'var(--pastel-amber-bg)',
          desc: 'Live ratio of capital spent per rupee of inflow from your ledger.'
        },
        {
          name: 'Runway (Months Remaining)',
          val: runwayMo >= 99 ? '∞ mo' : `${runwayMo.toFixed(1)} mo`,
          benchmark: '> 12 months minimum',
          status: runwayMo >= 12 ? 'Safe' : runwayMo >= 6 ? 'Warning' : 'Critical',
          statusColor: runwayMo >= 12 ? '#166534' : runwayMo >= 6 ? '#854d0e' : '#991b1b',
          statusBg: runwayMo >= 12 ? 'var(--pastel-green-bg)' : 'var(--pastel-amber-bg)',
          desc: 'Estimated survival runway based on total capital inflow and trailing burn rate.'
        }
      ]
    },
    {
      category: 'GROWTH EFFICIENCY & UNIT ECONOMICS',
      icon: TrendingUp,
      items: [
        {
          name: 'LTV / CAC Ratio',
          val: `${ltvCacRatio.toFixed(1)}x`,
          benchmark: '> 3.0x Target',
          status: ltvCacRatio >= 3.0 ? 'Strong' : 'Needs Optimization',
          statusColor: ltvCacRatio >= 3.0 ? '#166534' : '#854d0e',
          statusBg: ltvCacRatio >= 3.0 ? 'var(--pastel-green-bg)' : 'var(--pastel-amber-bg)',
          desc: 'Lifetime Customer Value relative to Acquisition Cost derived from Firestore settings.'
        },
        {
          name: 'CAC Payback Period',
          val: `${paybackMonths.toFixed(1)} mo`,
          benchmark: '< 12 months',
          status: paybackMonths <= 12 ? 'Fast Recovery' : 'Extended',
          statusColor: paybackMonths <= 12 ? '#166534' : '#854d0e',
          statusBg: paybackMonths <= 12 ? 'var(--pastel-green-bg)' : 'var(--pastel-amber-bg)',
          desc: 'Number of months required to recoup the cost of acquiring one paying customer.'
        },
        {
          name: 'Average Customer Lifetime Value (LTV)',
          val: formatINR(ltv),
          benchmark: 'Expanding MoM',
          status: 'Tracked',
          statusColor: '#166534',
          statusBg: 'var(--pastel-green-bg)',
          desc: 'Average revenue generated per customer based on total inflow divided by customer count.'
        },
        {
          name: 'Customer Acquisition Cost (CAC)',
          val: formatINR(cac),
          benchmark: 'Controlled',
          status: 'Active Metric',
          statusColor: '#166534',
          statusBg: 'var(--pastel-green-bg)',
          desc: 'Marketing spend divided by newly acquired customers in period.'
        }
      ]
    },
    {
      category: 'OPERATIONAL EXPENDITURE RATIOS',
      icon: DollarSign,
      items: [
        {
          name: 'Operating Expense Ratio (OpEx ÷ Revenue)',
          val: totalIncome > 0 ? `${((totalExpenses / totalIncome) * 100).toFixed(1)}%` : '0.0%',
          benchmark: '< 80% at Scale',
          status: totalIncome > totalExpenses ? 'Profitable' : 'Pre-Profit',
          statusColor: totalIncome > totalExpenses ? '#166534' : '#854d0e',
          statusBg: totalIncome > totalExpenses ? 'var(--pastel-green-bg)' : 'var(--pastel-amber-bg)',
          desc: 'Proportion of total income consumed by operational and cloud costs.'
        }
      ]
    }
  ]

  async function handleSaveSettings() {
    setSaving(true)
    try {
      await updateCompanySettings('org-paisa-default', {
        activeCustomers: parseInt(form.activeCustomers) || 12,
        totalMarketingSpend: parseFloat(form.totalMarketingSpend) || 150000,
        totalAcquiredCustomers: parseInt(form.totalAcquiredCustomers) || 8,
        targetRunwayMonths: parseInt(form.targetRunwayMonths) || 18,
      })
      toast.success('Unit economics parameters updated in Firestore')
      setOpenEdit(false)
    } catch (e) {
      toast.error('Failed to update company parameters')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header with Edit Unit Metrics */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-tabular tracking-tight">Health Ratios & Unit Economics</h1>
          <p className="text-xs text-slate-500">
            Real-time financial health, capital efficiency, and customer acquisition payback
          </p>
        </div>
        <button 
          onClick={() => setOpenEdit(true)} 
          className="btn-secondary px-3.5 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Edit3 size={13} />
          <span>Edit Unit Metrics</span>
        </button>
      </div>

      {/* Ratios Groups */}
      <div className="space-y-6">
        {RATIOS.map((group) => {
          const Icon = group.icon
          return (
            <div key={group.category} className="space-y-3">
              <div className="flex items-center gap-2">
                <Icon size={14} className="text-orange-500" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  {group.category}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {group.items.map((item) => (
                  <div key={item.name} className="card p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-medium text-slate-800 dark:text-slate-200">{item.name}</h4>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">Benchmark: {item.benchmark}</p>
                      </div>
                      <span 
                        className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                        style={{ background: item.statusBg, color: item.statusColor }}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100">
                      {item.val}
                    </div>

                    <p className="text-[11px] text-slate-500 leading-relaxed border-t pt-2.5" style={{ borderColor: 'var(--border)' }}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Edit Modal */}
      <Modal open={openEdit} onClose={() => setOpenEdit(false)} title="Update Unit Economics Metrics">
        <div className="space-y-4">
          <Input 
            label="Active Customers / Clients" 
            placeholder="e.g. 12" 
            type="number"
            value={form.activeCustomers} 
            onChange={e => setForm(f => ({ ...f, activeCustomers: e.target.value }))} 
          />
          <Input 
            label="Total Growth & Marketing Spend (INR)" 
            placeholder="e.g. 150000" 
            type="number"
            value={form.totalMarketingSpend} 
            onChange={e => setForm(f => ({ ...f, totalMarketingSpend: e.target.value }))} 
          />
          <Input 
            label="Customers Acquired from Spend" 
            placeholder="e.g. 8" 
            type="number"
            value={form.totalAcquiredCustomers} 
            onChange={e => setForm(f => ({ ...f, totalAcquiredCustomers: e.target.value }))} 
          />
          <Input 
            label="Target Runway Buffer (Months)" 
            placeholder="e.g. 18" 
            type="number"
            value={form.targetRunwayMonths} 
            onChange={e => setForm(f => ({ ...f, targetRunwayMonths: e.target.value }))} 
          />

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setOpenEdit(false)} className="btn-secondary px-4 py-2 text-xs">
              Cancel
            </button>
            <button onClick={handleSaveSettings} disabled={saving} className="btn-primary px-4 py-2 text-xs">
              {saving ? 'Saving...' : 'Update Metrics in Database'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
