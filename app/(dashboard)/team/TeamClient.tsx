'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Mail, UserPlus, Crown, Edit3, Eye, Trash2, Clock } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'

const ROLE_META: Record<string, { label: string; icon: any; col: string; bg: string }> = {
  owner:  { label: 'Owner',  icon: Crown,  col: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  editor: { label: 'Editor', icon: Edit3,  col: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
  viewer: { label: 'Viewer', icon: Eye,    col: '#64748b', bg: 'rgba(100,116,139,0.1)' },
}

export default function TeamClient({ members, invitations, currentMember, orgId }: any) {
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('editor')
  const [sending, setSending] = useState(false)
  const [invites, setInvites] = useState(invitations)

  const isOwner = currentMember.role === 'owner'

  async function handleInvite() {
    if (!email) return
    setSending(true)
    const { data, error } = await supabase.from('invitations').insert({
      org_id: orgId, email, role, invited_by: null
    }).select().single()
    if (!error && data) {
      setInvites((prev: any[]) => [data, ...prev])
      setEmail('')
      setOpen(false)
    }
    setSending(false)
  }

  async function handleRevoke(id: string) {
    await supabase.from('invitations').delete().eq('id', id)
    setInvites((prev: any[]) => prev.filter((i: any) => i.id !== id))
  }

  return (
    <div className="p-6 space-y-5">
      {/* Members */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h3 className="text-sm font-semibold text-white">Team Members</h3>
            <p className="text-xs text-slate-500 mt-0.5">{members.length} member{members.length !== 1 ? 's' : ''}</p>
          </div>
          {isOwner && (
            <button onClick={() => setOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
              <UserPlus size={14} /> Invite Member
            </button>
          )}
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {members.map((m: any) => {
            const meta = ROLE_META[m.role] || ROLE_META.viewer
            const Icon = meta.icon
            const isSelf = m.id === currentMember.id
            return (
              <div key={m.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #f97316, #a855f7)' }}>
                  {(m.name || m.email || '?')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white">{m.name || m.email}</p>
                    {isSelf && <span className="text-xs px-2 py-0.5 rounded-full text-slate-400" style={{ background: 'var(--bg-hover)' }}>You</span>}
                  </div>
                  <p className="text-xs text-slate-500">{m.email}</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: meta.bg }}>
                  <Icon size={12} style={{ color: meta.col }} />
                  <span className="text-xs font-medium" style={{ color: meta.col }}>{meta.label}</span>
                </div>
                <span className="text-xs text-slate-500">
                  Joined {new Date(m.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Pending Invitations */}
      {invites.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h3 className="text-sm font-semibold text-white">Pending Invitations</h3>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {invites.map((inv: any) => (
              <div key={inv.id} className="flex items-center gap-4 px-5 py-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--bg-hover)' }}>
                  <Mail size={14} className="text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{inv.email}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={10} />
                    Invited · expires {new Date(inv.expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-lg font-medium capitalize"
                  style={{ background: ROLE_META[inv.role]?.bg, color: ROLE_META[inv.role]?.col }}>
                  {inv.role}
                </span>
                <span className="text-xs px-2 py-1 rounded-full text-amber-400" style={{ background: 'rgba(245,158,11,0.1)' }}>
                  Pending
                </span>
                {isOwner && (
                  <button onClick={() => handleRevoke(inv.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Roles explanation */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Role Permissions</h3>
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(ROLE_META).map(([key, meta]) => {
            const Icon = meta.icon
            const perms: Record<string, string[]> = {
              owner:  ['Full access', 'Manage members', 'Delete org', 'All transactions'],
              editor: ['Add transactions', 'Edit transactions', 'View all reports', 'Cannot manage team'],
              viewer: ['View transactions', 'View reports', 'View splits', 'Cannot add/edit'],
            }
            return (
              <div key={key} className="p-4 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Icon size={14} style={{ color: meta.col }} />
                  <span className="text-sm font-semibold" style={{ color: meta.col }}>{meta.label}</span>
                </div>
                <ul className="space-y-1">
                  {perms[key].map(p => (
                    <li key={p} className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span style={{ color: meta.col }}>·</span> {p}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>

      {/* Invite Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Invite Team Member">
        <div className="space-y-4">
          <Input label="Email address" type="email" placeholder="teammate@startup.com" value={email} onChange={e => setEmail(e.target.value)} />
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400">Role</label>
            <div className="grid grid-cols-2 gap-2">
              {['editor','viewer'].map(r => {
                const meta = ROLE_META[r]; const Icon = meta.icon
                return (
                  <button key={r} onClick={() => setRole(r)}
                    className="flex items-center gap-2 p-3 rounded-xl text-sm font-medium transition-all text-left"
                    style={role === r
                      ? { background: meta.bg, border: `1px solid ${meta.col}`, color: meta.col }
                      : { background: 'var(--bg-hover)', border: '1px solid var(--border)', color: '#64748b' }}>
                    <Icon size={14} /> {meta.label}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="p-3 rounded-xl text-xs text-slate-400" style={{ background: 'var(--bg-hover)' }}>
            They will receive an invitation link valid for 7 days. Once accepted, they can access your workspace.
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setOpen(false)}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all"
              style={{ border: '1px solid var(--border)' }}>Cancel</button>
            <button onClick={handleInvite} disabled={sending || !email}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
              {sending ? 'Sending...' : 'Send Invite'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
