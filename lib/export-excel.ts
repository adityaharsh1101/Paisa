import * as XLSX from 'xlsx'
import { db } from './firebase'
import { collection, getDocs, doc, getDoc, query, where, orderBy } from 'firebase/firestore'

export interface ExportData {
  orgName: string
  year: number
  transactions: any[]
  members: any[]
  balances: any[]
  fxRates: any[]
  categories: any[]
  fundingRounds?: any[]
}

export function generatePaisaWorkbook(data: ExportData) {
  const wb = XLSX.utils.book_new()
  const { orgName, year, transactions, members, balances, fxRates, categories, fundingRounds = [] } = data

  // 1. Settings Sheet
  const settingsData = [
    ['⚙️ SETTINGS & CONTROLS'],
    ['Organization', orgName],
    ['Active Financial Year', year],
    ['Home Currency', 'INR (₹)'],
    ['Generated At', new Date().toISOString()],
    [],
    ['💱 FX RATES'],
    ['Currency', 'Rate to INR', 'Source', 'Note'],
    ['INR', 1, 'Fixed', 'Home currency'],
    ['USD', 86.5, 'Live Reference', 'Auto-conversion rate'],
    ['EUR', 92.4, 'Live Reference', 'Auto-conversion rate'],
    ['GBP', 109.2, 'Live Reference', 'Auto-conversion rate'],
  ]
  const wsSettings = XLSX.utils.aoa_to_sheet(settingsData)
  XLSX.utils.book_append_sheet(wb, wsSettings, '⚙️ Settings')

  // 2. Master Log Sheet
  const masterHeaders = [
    'Date', 'Type', 'Category', 'Description / Title', 'CCY', 'Amount (INR)', 
    'Paid By', 'Notes'
  ]
  const masterRows = transactions.map(t => [
    t.date,
    t.type?.toUpperCase(),
    t.categories?.name || t.category || 'General',
    t.title || t.description || '',
    t.currency || 'INR',
    Number(t.amount_inr || t.amount || 0),
    t.paid_by_member?.name || t.paid_by || 'Company',
    t.notes || ''
  ])
  const wsMaster = XLSX.utils.aoa_to_sheet([
    ['📝 MASTER LOG — Complete Financial Transaction Record (Live Database)'],
    masterHeaders,
    ...masterRows
  ])
  XLSX.utils.book_append_sheet(wb, wsMaster, '📝 Master Log')

  // 3. P&L Statement Sheet
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const pnlMonthlyIncome = months.map((_, i) => 
    transactions.filter(t => t.type === 'income' && new Date(t.date).getMonth() === i)
      .reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  )
  const pnlMonthlyExpense = months.map((_, i) => 
    transactions.filter(t => t.type === 'expense' && new Date(t.date).getMonth() === i)
      .reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  )
  const pnlEbitda = pnlMonthlyIncome.map((inc, i) => inc - pnlMonthlyExpense[i])

  const pnlRows = [
    ['📊 P&L STATEMENT (INR)', `Year: ${year}`],
    ['Metric', ...months, 'Total / YTD'],
    ['Gross Inflow (INR)', ...pnlMonthlyIncome, pnlMonthlyIncome.reduce((a, b) => a + b, 0)],
    ['Total Operating Expenses (INR)', ...pnlMonthlyExpense, pnlMonthlyExpense.reduce((a, b) => a + b, 0)],
    ['EBITDA (Operating Profit)', ...pnlEbitda, pnlEbitda.reduce((a, b) => a + b, 0)],
    ['Net Profit / Loss', ...pnlEbitda, pnlEbitda.reduce((a, b) => a + b, 0)]
  ]
  const wsPnl = XLSX.utils.aoa_to_sheet(pnlRows)
  XLSX.utils.book_append_sheet(wb, wsPnl, '📊 P&L Statement')

  // 4. Split Ledger Sheet
  const totalExp = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount_inr || 0), 0)
  const splitRows = [
    ['⚖️ SPLIT LEDGER & FOUNDER ALLOCATIONS'],
    ['Member / Founder', 'Role', 'Agreed Split %', 'Actual Paid (INR)', 'Fair Share (INR)', 'Net Balance (INR)'],
    ...members.map(m => {
      const paid = transactions.filter(t => t.type === 'expense' && t.paid_by_member?.name === m.name).reduce((s, t) => s + Number(t.amount_inr || 0), 0)
      const fair = totalExp * ((m.split_ratio || 50) / 100)
      return [m.name, m.role, `${m.split_ratio || 50}%`, paid, fair, paid - fair]
    })
  ]
  const wsSplit = XLSX.utils.aoa_to_sheet(splitRows)
  XLSX.utils.book_append_sheet(wb, wsSplit, '⚖️ Split Ledger')

  // 5. Funding Log Sheet
  const fundingRows = [
    ['🏦 FUNDING LOG & CAP TABLE TRANCHES'],
    ['Date', 'Investor', 'Round Stage', 'Original CCY', 'Amount (Original)', 'Amount (INR)', 'Equity Dilution', 'Post-Money Valuation (INR)', 'Status'],
    ...fundingRounds.map(r => [
      r.date, r.investor, r.roundType, r.ccy, r.amountCcy, r.amountInr, r.equityPct, r.valuationInr, r.status
    ])
  ]
  const wsFunding = XLSX.utils.aoa_to_sheet(fundingRows)
  XLSX.utils.book_append_sheet(wb, wsFunding, '🏦 Funding Log')

  return wb
}

export async function exportLivePaisaWorkbook(orgId: string = 'org-paisa-default', filename: string = 'Paisa_Financial_Model.xlsx') {
  const [txSnap, memSnap, catSnap, fundSnap, settingsSnap] = await Promise.all([
    getDocs(query(collection(db, 'transactions'), where('orgId', '==', orgId), orderBy('date', 'desc'))),
    getDocs(query(collection(db, 'members'), where('orgId', '==', orgId))),
    getDocs(query(collection(db, 'categories'), where('orgId', '==', orgId))),
    getDocs(query(collection(db, 'funding_rounds'), where('orgId', '==', orgId))),
    getDoc(doc(db, 'company_settings', orgId)),
  ])

  const transactions: any[] = []
  txSnap.forEach(d => transactions.push({ id: d.id, ...d.data() }))

  const members: any[] = []
  memSnap.forEach(d => members.push({ id: d.id, ...d.data() }))

  const categories: any[] = []
  catSnap.forEach(d => categories.push({ id: d.id, ...d.data() }))

  const fundingRounds: any[] = []
  fundSnap.forEach(d => fundingRounds.push({ id: d.id, ...d.data() }))

  const settings = settingsSnap.exists() ? settingsSnap.data() : { companyName: 'Paisa Tech Labs' }

  const wb = generatePaisaWorkbook({
    orgName: settings.companyName || 'Paisa Tech Labs',
    year: new Date().getFullYear(),
    transactions,
    members: members.length > 0 ? members : [{ name: 'Aditya (Founder)', role: 'admin', split_ratio: 50 }],
    balances: [],
    fxRates: [],
    categories,
    fundingRounds
  })

  XLSX.writeFile(wb, filename)
}

export function downloadPaisaWorkbook(data: ExportData, filename: string = 'Paisa_Soulamore_Finances.xlsx') {
  const wb = generatePaisaWorkbook(data)
  XLSX.writeFile(wb, filename)
}
