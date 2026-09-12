export type Role = 'owner' | 'editor' | 'viewer'
export type TxType = 'income' | 'expense'
export type SplitType = '50/50' | 'custom' | 'member_a_100' | 'member_b_100'
export type TxStatus = 'confirmed' | 'pending' | 'disputed'

export interface Organisation {
  id: string
  name: string
  slug: string
  home_ccy: string
  plan: string
  created_at: string
}

export interface Member {
  id: string
  org_id: string
  user_id: string
  email: string
  name: string | null
  avatar_url: string | null
  role: Role
  created_at: string
}

export interface Category {
  id: string
  org_id: string
  name: string
  type: TxType
  colour: string
  icon: string
  is_default: boolean
}

export interface Transaction {
  id: string
  org_id: string
  date: string
  type: TxType
  category_id: string | null
  category?: Category
  description: string | null
  currency: string
  amount: number
  amount_inr: number
  paid_by: string | null
  paid_by_member?: Member
  split_type: SplitType
  status: TxStatus
  notes: string | null
  created_at: string
}

export interface FxRate {
  id: string
  org_id: string
  from_ccy: string
  to_ccy: string
  rate: number
}

export interface SplitBalance {
  member_id: string
  member_name: string
  total_paid: number
  total_owed: number
  balance: number
}
