import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  getDocs,
  serverTimestamp,
  Unsubscribe
} from 'firebase/firestore';
import { db } from './firebase';

export interface TransactionDoc {
  id?: string;
  orgId: string;
  title: string;
  amount_inr: number;
  amount_original?: number;
  currency?: string;
  type: 'income' | 'expense';
  categories?: {
    id?: string;
    name: string;
    colour: string;
  };
  paid_by_member?: {
    id?: string;
    name: string;
  };
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt?: any;
}

export interface CategoryDoc {
  id?: string;
  orgId: string;
  name: string;
  colour: string;
  type?: 'income' | 'expense';
}

export interface MemberDoc {
  id?: string;
  orgId: string;
  userId?: string;
  name: string;
  email?: string;
  role: 'admin' | 'member' | 'viewer';
  split_ratio: number;
  equity_pct?: number;
}

export interface FundingRoundDoc {
  id?: string;
  orgId: string;
  date: string;
  investor: string;
  roundType: string;
  ccy: 'INR' | 'USD' | 'EUR';
  amountCcy: number;
  amountInr: number;
  equityPct: string;
  valuationInr: number;
  stage: string;
  status: string;
  notes?: string;
  createdAt?: any;
}

export interface CompanySettingsDoc {
  orgId: string;
  companyName: string;
  baseCurrency: string;
  fiscalYearStart: string;
  activeCustomers?: number;
  totalMarketingSpend?: number;
  totalAcquiredCustomers?: number;
  targetRunwayMonths?: number;
  updatedAt?: any;
}

export const DEFAULT_CATEGORIES = [
  { name: 'Infrastructure & Cloud', colour: '#f97316', type: 'expense' as const },
  { name: 'Enterprise Revenue', colour: '#10b981', type: 'income' as const },
  { name: 'Software & Tools', colour: '#8b5cf6', type: 'expense' as const },
  { name: 'Marketing & Growth', colour: '#ec4899', type: 'expense' as const },
  { name: 'Office & Facilities', colour: '#3b82f6', type: 'expense' as const },
  { name: 'Investment / Funding', colour: '#22c55e', type: 'income' as const },
  { name: 'Legal & Compliance', colour: '#eab308', type: 'expense' as const },
  { name: 'Team Salaries / Stipends', colour: '#ef4444', type: 'expense' as const },
];

export const DEFAULT_MEMBERS = [
  { name: 'Aditya (Founder)', role: 'admin' as const, split_ratio: 50, equity_pct: 50 },
  { name: 'Co-Founder (Tech)', role: 'member' as const, split_ratio: 50, equity_pct: 50 },
];

// --- SEEDING & ORG INITIALIZATION ---
export async function initializeOrgIfNeeded(orgId: string = 'org-paisa-default') {
  try {
    const settingsRef = doc(db, 'company_settings', orgId);
    const settingsSnap = await getDoc(settingsRef);
    
    if (!settingsSnap.exists()) {
      await setDoc(settingsRef, {
        orgId,
        companyName: 'Paisa Tech Labs',
        baseCurrency: 'INR',
        fiscalYearStart: '04-01',
        activeCustomers: 12,
        totalMarketingSpend: 150000,
        totalAcquiredCustomers: 8,
        targetRunwayMonths: 18,
        createdAt: serverTimestamp(),
      });
    }

    // Seed default categories if empty
    const catQuery = query(collection(db, 'categories'), where('orgId', '==', orgId));
    const catSnap = await getDocs(catQuery);
    if (catSnap.empty) {
      for (const cat of DEFAULT_CATEGORIES) {
        await addDoc(collection(db, 'categories'), {
          ...cat,
          orgId,
          createdAt: serverTimestamp(),
        });
      }
    }

    // Seed default members if empty
    const memQuery = query(collection(db, 'members'), where('orgId', '==', orgId));
    const memSnap = await getDocs(memQuery);
    if (memSnap.empty) {
      for (const mem of DEFAULT_MEMBERS) {
        await addDoc(collection(db, 'members'), {
          ...mem,
          orgId,
          createdAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    console.warn('Org auto-initialization notice:', err);
  }
}

// --- TRANSACTIONS ---
export function subscribeTransactions(
  orgId: string = 'org-paisa-default', 
  onData: (txs: TransactionDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'transactions'), 
    where('orgId', '==', orgId),
    orderBy('date', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const list: TransactionDoc[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...(doc.data() as Omit<TransactionDoc, 'id'>) });
    });
    onData(list);
  }, (error) => {
    console.error('Firestore transactions subscribe error:', error);
  });
}

export async function addTransaction(orgId: string, tx: Omit<TransactionDoc, 'id' | 'orgId'>) {
  return await addDoc(collection(db, 'transactions'), {
    ...tx,
    orgId,
    createdAt: serverTimestamp(),
  });
}

export async function deleteTransaction(txId: string) {
  return await deleteDoc(doc(db, 'transactions', txId));
}

// --- CATEGORIES ---
export function subscribeCategories(
  orgId: string = 'org-paisa-default',
  onData: (cats: CategoryDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, 'categories'), where('orgId', '==', orgId));
  return onSnapshot(q, (snapshot) => {
    const list: CategoryDoc[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...(doc.data() as Omit<CategoryDoc, 'id'>) });
    });
    onData(list);
  });
}

export async function addCategory(orgId: string, cat: Omit<CategoryDoc, 'id' | 'orgId'>) {
  return await addDoc(collection(db, 'categories'), {
    ...cat,
    orgId,
    createdAt: serverTimestamp(),
  });
}

// --- MEMBERS ---
export function subscribeMembers(
  orgId: string = 'org-paisa-default',
  onData: (members: MemberDoc[]) => void
): Unsubscribe {
  const q = query(collection(db, 'members'), where('orgId', '==', orgId));
  return onSnapshot(q, (snapshot) => {
    const list: MemberDoc[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...(doc.data() as Omit<MemberDoc, 'id'>) });
    });
    onData(list);
  });
}

export async function addMember(orgId: string, mem: Omit<MemberDoc, 'id' | 'orgId'>) {
  return await addDoc(collection(db, 'members'), {
    ...mem,
    orgId,
    createdAt: serverTimestamp(),
  });
}

export async function updateMember(memId: string, data: Partial<MemberDoc>) {
  return await updateDoc(doc(db, 'members', memId), data);
}

// --- FUNDING ROUNDS ---
export function subscribeFundingRounds(
  orgId: string = 'org-paisa-default',
  onData: (rounds: FundingRoundDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'funding_rounds'),
    where('orgId', '==', orgId),
    orderBy('date', 'asc')
  );
  return onSnapshot(q, (snapshot) => {
    const list: FundingRoundDoc[] = [];
    snapshot.forEach((doc) => {
      list.push({ id: doc.id, ...(doc.data() as Omit<FundingRoundDoc, 'id'>) });
    });
    onData(list);
  });
}

export async function addFundingRound(orgId: string, round: Omit<FundingRoundDoc, 'id' | 'orgId'>) {
  return await addDoc(collection(db, 'funding_rounds'), {
    ...round,
    orgId,
    createdAt: serverTimestamp(),
  });
}

export async function deleteFundingRound(roundId: string) {
  return await deleteDoc(doc(db, 'funding_rounds', roundId));
}

// --- COMPANY SETTINGS ---
export function subscribeCompanySettings(
  orgId: string = 'org-paisa-default',
  onData: (settings: CompanySettingsDoc | null) => void
): Unsubscribe {
  const docRef = doc(db, 'company_settings', orgId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      onData({ orgId, ...(docSnap.data() as Omit<CompanySettingsDoc, 'orgId'>) });
    } else {
      onData(null);
    }
  });
}

export async function updateCompanySettings(orgId: string, data: Partial<CompanySettingsDoc>) {
  const docRef = doc(db, 'company_settings', orgId);
  return await setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
}
