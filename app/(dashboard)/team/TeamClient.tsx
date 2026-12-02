'use client'

import { useState, useEffect } from 'react'
import { Mail, UserPlus, Crown, Edit3, Eye, Trash2, Clock, Percent } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import { toast } from 'sonner'
import { 
  subscribeMembers, 
  addMember, 
  updateMember, 
  MemberDoc, 
  initializeOrgIfNeeded 
} from '@/lib/firestore-service'

const ROLE_META: Record<string, { label: string; icon: any; col: string; bg: string }> = {
  admin:  { label: 'Admin (Founder)',  icon: Crown,  col: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  owner:  { label: 'Owner (Founder)',  icon: Crown,  col: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  member: { label: 'Co-Founder / Core', icon: Edit3,  col: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  viewer: { label: 'Advisor / Viewer',  icon: Eye,    col: '#64748b', bg: 'rgba(100,116,139,0.1)' },
}

export default function TeamClient() {
  const [members, setMembers] = useState<MemberDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [openSplit, setOpenSplit] = useState(false)
  const [selectedMember, setSelectedMember] = useState<MemberDoc | null>(null)
  const [splitRatio, setSplitRatio] = useState('50')
  const [equityPct, setEquityPct] = useState('50')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'member' | 'viewer'>('member')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    initializeOrgIfNeeded('org-paisa-default')
    const unsub = subscribeMembers('org-paisa-default', (data) => {
      setMembers(data)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function handleAddMember() {
    if (!name.trim()) {
      toast.error('Please provide member name')
      return
    }
    setSaving(true)
    try {
      await addMember('org-paisa-default', {
        name: name.trim(),
        email: email.trim(),
        role,
        split_ratio: 50,
        equity_pct: 0
      })
      toast.success(`Team member ${name.trim()} added to Firestore`)
      setName('')
      setEmail('')
      setOpen(false)
    } catch (e) {
      toast.error('Failed to add member to Firestore')
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdateSplit() {
    if (!selectedMember?.id) return
    setSaving(true)
    try {
      await updateMember(selectedMember.id, {
        split_ratio: parseFloat(splitRatio) || 50,
        equity_pct: parseFloat(equityPct) || 0
      })
      toast.success(`Updated allocation for ${selectedMember.name}`)
      setOpenSplit(false)
    } catch (e) {
      toast.error('Failed to update member in Firestore')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-tabular tracking-tight">Team Seats & Cap Table Allocation</h1>
          <p className="text-xs text-slate-500">
            Manage founders, core team access, shared expense split weights, and equity ownership
          </p>
        </div>
        <button 
          onClick={() => setOpen(true)}
          className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <UserPlus size={14} />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Members List */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold">Active Team & Founders</h3>
          <span className="text-xs font-mono text-slate-400">{members.length} members in workspace</span>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {members.map((m) => {
            const meta = ROLE_META[m.role] || ROLE_META.member
            const Icon = meta.icon
            return (
              <div key={m.id || m.name} className="flex items-center justify-between p-4 hover:opacity-95 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold">{m.name}</h4>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold flex items-center gap-1" style={{ background: meta.bg, color: meta.col }}>
                        <Icon size={10} />
                        <span>{meta.label}</span>
                      </span>
                    </div>
                    {m.email && <p className="text-[11px] font-mono text-slate-400 mt-0.5">{m.email}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Expense Split Share</span>
                    <span className="text-xs font-mono font-semibold">{m.split_ratio || 50}%</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Equity Ownership</span>
                    <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">{m.equity_pct || 0}%</span>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedMember(m)
                      setSplitRatio(String(m.split_ratio || 50))
                      setEquityPct(String(m.equity_pct || 0))
                      setOpenSplit(true)
                    }}
                    className="btn-secondary px-2.5 py-1 text-xs"
                  >
                    Adjust Allocations
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Add Team Member / Founder">
        <div className="space-y-4">
          <Input 
            label="Full Name / Display Name" 
            placeholder="e.g. Harsh (Co-Founder)" 
            value={name} 
            onChange={e => setName(e.target.value)} 
          />
          <Input 
            label="Email Address" 
            placeholder="e.g. founder@startup.com" 
            type="email"
            value={email} 
            onChange={e => setEmail(e.target.value)} 
          />
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Role & Permissions</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value as any)}
              className="w-full px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              <option value="admin">Admin (Full Control)</option>
              <option value="member">Member (Can Log & View)</option>
              <option value="viewer">Viewer (Read-Only)</option>
            </select>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setOpen(false)} className="btn-secondary px-4 py-2 text-xs">Cancel</button>
            <button onClick={handleAddMember} disabled={saving} className="btn-primary px-4 py-2 text-xs">
              {saving ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Adjust Allocation Modal */}
      <Modal open={openSplit} onClose={() => setOpenSplit(false)} title={`Adjust Split & Equity for ${selectedMember?.name}`}>
        <div className="space-y-4">
          <Input 
            label="Agreed Split Weight (%)" 
            placeholder="e.g. 50" 
            type="number"
            value={splitRatio} 
            onChange={e => setSplitRatio(e.target.value)} 
          />
          <Input 
            label="Cap Table Equity Share (%)" 
            placeholder="e.g. 45" 
            type="number"
            value={equityPct} 
            onChange={e => setEquityPct(e.target.value)} 
          />

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setOpenSplit(false)} className="btn-secondary px-4 py-2 text-xs">Cancel</button>
            <button onClick={handleUpdateSplit} disabled={saving} className="btn-primary px-4 py-2 text-xs">
              {saving ? 'Updating...' : 'Save Allocation to Database'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
