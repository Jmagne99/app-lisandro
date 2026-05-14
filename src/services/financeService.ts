import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  writeBatch, 
  doc 
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './authService';

export enum FinancialType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

export enum FinancialCategory {
  COMMISSION = 'commission',
  FIXED_FEE = 'fixed_fee',
  SERVICES = 'services',
  MARKETING = 'marketing',
  MATERIALS = 'materials',
  OTHER = 'other'
}

export enum Currency {
  USD = 'USD',
  ARS = 'ARS'
}

export interface FinancialRecord {
  id?: string;
  type: FinancialType;
  category: FinancialCategory;
  amount: number;
  currency: Currency;
  exchangeRate?: number;
  amountUsd: number;
  date: string;
  description: string;
  year: number;
  month: number;
  isClosed: boolean;
  ownerId: string;
  createdAt: any;
}

export interface ClosedMonth {
  id?: string;
  year: number;
  month: number;
  totalIncome: number;
  totalExpenses: number;
  netMargin: number;
  closedAt: any;
  ownerId: string;
}

export const addFinancialRecord = async (record: Omit<FinancialRecord, 'id' | 'ownerId' | 'createdAt' | 'isClosed'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  
  try {
    await addDoc(collection(db, 'financial_records'), {
      ...record,
      ownerId: user.uid,
      isClosed: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'financial_records');
    throw error;
  }
};

export const fetchAllFinancialRecords = async (): Promise<FinancialRecord[]> => {
  const user = auth.currentUser;
  if (!user) return [];
  
  try {
    const q = query(
      collection(db, 'financial_records'),
      where('ownerId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FinancialRecord[];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'financial_records');
    return [];
  }
};

export const closeMonth = async (year: number, month: number, records: FinancialRecord[]) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  const monthRecords = records.filter(r => r.year === year && r.month === month);
  const totalIncome = monthRecords.filter(r => r.type === FinancialType.INCOME).reduce((sum, r) => sum + r.amountUsd, 0);
  const totalExpenses = monthRecords.filter(r => r.type === FinancialType.EXPENSE).reduce((sum, r) => sum + r.amountUsd, 0);
  const netMargin = totalIncome - totalExpenses;

  const batch = writeBatch(db);

  // Create closed month record
  const closedMonthRef = doc(collection(db, 'closed_months'));
  batch.set(closedMonthRef, {
    year,
    month,
    totalIncome,
    totalExpenses,
    netMargin,
    ownerId: user.uid,
    closedAt: serverTimestamp()
  });

  // Mark records as closed
  monthRecords.forEach(r => {
    if (r.id) {
      const recordRef = doc(db, 'financial_records', r.id);
      batch.update(recordRef, { isClosed: true });
    }
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'financial_records/close_month');
    throw error;
  }
};

export const fetchClosedMonths = async (): Promise<ClosedMonth[]> => {
  const user = auth.currentUser;
  if (!user) return [];
  
  const q = query(
    collection(db, 'closed_months'),
    where('ownerId', '==', user.uid),
    orderBy('year', 'desc'),
    orderBy('month', 'desc')
  );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ClosedMonth[];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'closed_months');
    return [];
  }
};
