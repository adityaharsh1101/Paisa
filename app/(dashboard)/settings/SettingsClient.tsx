'use client'

import { useState, useEffect } from 'react'
import Input from '@/components/ui/Input'
import { Save, RefreshCw, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { 
  subscribeCompanySettings, 
  updateCompanySettings, 
  subscribeCategories, 
  addCategory, 
  CategoryDoc, 
  CompanySettingsDoc,
  initializeOrgIfNeeded 
} from '@/lib/firestore-service'
import Modal from '@/components/ui/Modal'

export default function SettingsClient() {
  const [settings, setSettings] = useState<CompanySettingsDoc | null>(null)
  const [cats, setCats] = useState<CategoryDoc[]>([])
  const [companyName, setCompanyName] = useState('Paisa Tech Labs')
  const [baseCurrency, setBaseCurrency] = useState('INR')
  const [fiscalYearStart, setFiscalYearStart] = useState('04-01')
  const [saving, setSaving] = useState(false)

  const [openCat, setOpenCat] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatColour, setNewCatColour] = useState('#3b82f6')
  const [newCatType, setNewCatType] = useState<'expense' | 'income'>('expense')

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsubSettings = subscribeCompanySettings('org-paisa-default', (data) => {
      if (data) {
        setSettings(data)
        setCompanyName(data.companyName || 'Paisa Tech Labs')
        setBaseCurrency(data.baseCurrency || 'INR')
        setFiscalYearStart(data.fiscalYearStart || '04-01')
      }
    })
    const unsubCats = subscribeCategories('org-paisa-default', (data) => {
      setCats(data)
    })
    return () => {
      unsubSettings()
      unsubCats()
    }
  }, [])

  async function handleSaveSettings() {
    setSaving(true)
    try {
      await updateCompanySettings('org-paisa-default', {
        companyName,
        baseCurrency,
        fiscalYearStart
      })
      toast.success('Workspace settings updated in Firebase Firestore')
    } catch (e) {
      toast.error('Failed to update settings')
    } finally {
      setSaving(false)
    }
  }

  async function handleAddCategory() {
    if (!newCatName.trim()) {
      toast.error('Please enter category name')
      return
    }
    try {
      await addCategory('org-paisa-default', {
        name: newCatName.trim(),
        colour: newCatColour,
        type: newCatType
      })
      toast.success(`Category "${newCatName}" added to Firestore`)
      setNewCatName('')
      setOpenCat(false)
    } catch (e) {
      toast.error('Failed to add category')
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl animate-fade-in">
      {/* Workspace Entity */}
      <div className="card p-6 space-y-4">
        <h3 className="text-sm font-semibold">Workspace & Entity Identity</h3>
        <p className="text-xs text-slate-500">Configures reports, P&L statements, and Excel exports</p>

        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Company / Startup Legal Name" 
            value={companyName} 
            onChange={e => setCompanyName(e.target.value)} 
          />
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Base Currency</label>
            <select
              value={baseCurrency}
              onChange={e => setBaseCurrency(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              <option value="INR">INR (₹) — Indian Rupee</option>
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button 
            onClick={handleSaveSettings} 
            disabled={saving}
            className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            {saving ? <RefreshCw size={12} className="animate-spin" /> : <Save size={13} />}
            <span>Save Workspace Settings</span>
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">Ledger Categories</h3>
            <p className="text-xs text-slate-500">Live classification categories synchronized with Firestore</p>
          </div>
          <button 
            onClick={() => setOpenCat(true)}
            className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus size={13} />
            <span>Add Category</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {cats.map((c) => (
            <div key={c.id || c.name} className="flex items-center justify-between p-3 rounded-lg border" style={{ borderColor: 'var(--border)', background: 'var(--bg-subtle)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: c.colour }} />
                <span className="text-xs font-medium">{c.name}</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
                {c.type || 'expense'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Category Modal */}
      <Modal open={openCat} onClose={() => setOpenCat(false)} title="Create New Category">
        <div className="space-y-4">
          <Input 
            label="Category Name" 
            placeholder="e.g. AWS Infrastructure, Sales Commission" 
            value={newCatName} 
            onChange={e => setNewCatName(e.target.value)} 
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Type</label>
              <select
                value={newCatType}
                onChange={e => setNewCatType(e.target.value as any)}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                <option value="expense">Expense (Outflow)</option>
                <option value="income">Income (Inflow)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Badge Colour</label>
              <input 
                type="color" 
                value={newCatColour} 
                onChange={e => setNewCatColour(e.target.value)}
                className="w-full h-8 p-1 rounded-lg border cursor-pointer"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setOpenCat(false)} className="btn-secondary px-4 py-2 text-xs">Cancel</button>
            <button onClick={handleAddCategory} className="btn-primary px-4 py-2 text-xs">Save Category</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
