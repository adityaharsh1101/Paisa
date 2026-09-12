'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import Input from '@/components/ui/Input'
import { Save, RefreshCw, Trash2, Plus } from 'lucide-react'

export default function SettingsClient({ org, categories, fxRates, orgId, isOwner }: any) {
  const supabase = createClient()
  const [orgName, setOrgName] = useState(org?.name || '')
  const [fx, setFx] = useState<Record<string, number>>(
    Object.fromEntries(fxRates.map((r: any) => [r.from_ccy, Number(r.rate)]))
  )
  const [saving, setSaving] = useState<string | null>(null)
  const [cats, setCats] = useState(categories)

  async function saveOrgName() {
    setSaving('org')
    await supabase.from('organisations').update({ name: orgName }).eq('id', orgId)
    setSaving(null)
  }

  async function saveFx(ccy: string) {
    setSaving(ccy)
    await supabase.from('fx_rates').upsert({ org_id: orgId, from_ccy: ccy, to_ccy: 'INR', rate: fx[ccy] }, { onConflict: 'org_id,from_ccy,to_ccy' })
    setSaving(null)
  }

  async function deleteCat(id: string) {
    await supabase.from('categories').delete().eq('id', id)
    setCats((prev: any[]) => prev.filter((c: any) => c.id !== id))
  }

  return (
    <div className="p-6 space-y-5 max-w-2xl">

      {/* Organisation */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Organisation</h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <Input label="Company / Startup Name" value={orgName} onChange={e => setOrgName(e.target.value)} disabled={!isOwner} />
          </div>
          {isOwner && (
            <button onClick={saveOrgName} disabled={saving === 'org'}
              className="self-end flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
              {saving === 'org' ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              Save
            </button>
          )}
        </div>
      </div>

      {/* FX Rates */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-white mb-1">FX Rates</h3>
        <p className="text-xs text-slate-500 mb-4">All amounts convert to INR using these rates. Update them regularly.</p>
        <div className="space-y-3">
          {['EUR', 'USD'].map(ccy => (
            <div key={ccy} className="flex items-end gap-3">
              <div className="w-16 text-center py-2.5 rounded-xl text-sm font-mono font-bold text-white"
                style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                {ccy}
              </div>
              <span className="text-slate-500 pb-2.5 text-sm">=</span>
              <div className="flex-1">
                <Input label={`1 ${ccy} in INR`} type="number" step="0.01"
                  value={fx[ccy] || ''} onChange={e => setFx(f => ({ ...f, [ccy]: parseFloat(e.target.value) }))}
                  disabled={!isOwner} />
              </div>
              <span className="text-slate-500 pb-2.5 text-sm">INR</span>
              {isOwner && (
                <button onClick={() => saveFx(ccy)} disabled={saving === ccy}
                  className="self-end flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-white"
                  style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                  {saving === ccy ? <RefreshCw size={12} className="animate-spin" /> : <Save size={12} />}
                  Update
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h3 className="text-sm font-semibold text-white">Categories</h3>
            <p className="text-xs text-slate-500 mt-0.5">{cats.length} categories</p>
          </div>
        </div>

        {['expense','income'].map(type => (
          <div key={type}>
            <div className="px-5 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: type === 'income' ? '#14b8a6' : '#f97316', background: 'var(--bg-hover)' }}>
              {type} categories
            </div>
            {cats.filter((c: any) => c.type === type).map((cat: any) => (
              <div key={cat.id} className="flex items-center gap-3 px-5 py-3 border-b hover:bg-white/5 transition-all"
                style={{ borderColor: 'var(--border)' }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                  style={{ background: cat.colour + '20' }}>
                  {cat.icon}
                </div>
                <span className="flex-1 text-sm text-white">{cat.name}</span>
                <div className="w-3 h-3 rounded-full" style={{ background: cat.colour }} />
                {isOwner && !cat.is_default && (
                  <button onClick={() => deleteCat(cat.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 size={12} />
                  </button>
                )}
                {cat.is_default && <span className="text-xs text-slate-600">default</span>}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Danger zone */}
      {isOwner && (
        <div className="card p-5" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
          <h3 className="text-sm font-semibold text-red-400 mb-2">Danger Zone</h3>
          <p className="text-xs text-slate-500 mb-3">These actions are irreversible. Please be certain.</p>
          <button className="px-4 py-2 rounded-xl text-sm font-medium text-red-400 transition-all hover:bg-red-500/10"
            style={{ border: '1px solid rgba(239,68,68,0.3)' }}>
            Delete Organisation
          </button>
        </div>
      )}
    </div>
  )
}
