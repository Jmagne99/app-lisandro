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

export interface OperationCost {
  label: string;
  amount: number;
}

export interface ClosedOperation {
  id?: string;
  propertyTitle: string;
  propertyType: string;
  zone: string;
  buyerName: string;
  sellerName: string;
  closeDate: any;
  salePrice: number;
  totalCommission: number;
  agentNet: number;
  costs: OperationCost[];
  leadSource: 'referido' | 'portales' | 'organico' | 'redes' | 'otros';
  ownerId: string;
  createdAt: any;
}

export const saveOperation = async (operation: Omit<ClosedOperation, 'id' | 'ownerId' | 'createdAt'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  return await addDoc(collection(db, 'closed_operations'), {
    ...operation,
    ownerId: user.uid,
    createdAt: serverTimestamp()
  });
};

export const fetchOperations = async (): Promise<ClosedOperation[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    const q = query(
      collection(db, 'closed_operations'),
      where('ownerId', '==', user.uid),
      orderBy('closeDate', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ClosedOperation));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'closed_operations');
    return [];
  }
};

export const bulkImportOperations = async (data: any[]) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  const batch = writeBatch(db);
  const col = collection(db, 'closed_operations');

  data.forEach(item => {
    const newDoc = doc(col);
    batch.set(newDoc, {
      ...item,
      ownerId: user.uid,
      createdAt: serverTimestamp()
    });
  });

  await batch.commit();
};
