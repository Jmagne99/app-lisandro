import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './authService';

export interface Property {
  id: string;
  title: string;
  type: string;
  price: number;
  zone: string;
  status: string;
  bedrooms: number;
  bathrooms: number;
  m2: number;
  ownerId: string;
}

export const fetchActiveProperties = async (): Promise<Property[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    const q = query(collection(db, 'properties'), where('ownerId', '==', user.uid));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Property[];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'properties');
    return [];
  }
};
