import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp, 
  orderBy,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './authService';

// Interfaces
export interface Contact {
  id?: string;
  name: string;
  phone: string;
  email: string;
  typeId: string;
  source: string;
  birthday: string;
  notes: string;
  status: 'activo' | 'contactado' | 'visita' | 'negociacion' | 'reserva' | 'cerrado' | 'perdido';
  ownerId: string;
  createdAt: any;
  updatedAt: any;
}

export interface ContactType {
  id: string;
  label: string;
  color: string;
}

export interface Interaction {
  id?: string;
  contactId: string;
  actionType: string;
  description: string;
  date: string | any;
  ownerId: string;
}

// --- Contact Types ---
export const fetchContactTypes = async (): Promise<ContactType[]> => {
  const defaults = [
    { id: '1', label: 'Vendedor', color: '#ce1c2b' },
    { id: '2', label: 'Comprador Activo', color: '#3b82f6' },
    { id: '3', label: 'Comprador Pasivo', color: '#6366f1' },
    { id: '4', label: 'Referido', color: '#f59e0b' },
    { id: '5', label: 'Colega', color: '#10b981' },
    { id: '6', label: 'Frío', color: '#94a3b8' }
  ];
  return defaults;
};

// --- Contacts ---
export const createContact = async (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'ownerId'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  
  try {
    const docRef = await addDoc(collection(db, 'contacts'), {
      ...contact,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { id: docRef.id, ...contact };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'contacts');
    throw error;
  }
};

export const updateContact = async (id: string, contact: Partial<Contact>) => {
  const docRef = doc(db, 'contacts', id);
  try {
    await updateDoc(docRef, {
      ...contact,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `contacts/${id}`);
    throw error;
  }
};

export const subscribeToContacts = (callback: (contacts: Contact[]) => void) => {
  const user = auth.currentUser;
  if (!user) return () => {};
  
  const q = query(
    collection(db, 'contacts'),
    where('ownerId', '==', user.uid),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const contacts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Contact[];
    callback(contacts);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'contacts');
  });
};

export const fetchActiveContacts = async (): Promise<Contact[]> => {
  const user = auth.currentUser;
  if (!user) return [];
  const q = query(collection(db, 'contacts'), where('ownerId', '==', user.uid));
  try {
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Contact[];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'contacts');
    throw error;
  }
};

export const bulkImportContacts = async (contacts: any[]) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  const batch = writeBatch(db);
  const contactsCol = collection(db, 'contacts');

  contacts.forEach(c => {
    const docRef = doc(contactsCol);
    batch.set(docRef, {
      ...c,
      ownerId: user.uid,
      typeId: c.typeId || '1',
      status: c.status || 'activo',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  });

  try {
    await batch.commit();
    return { success: contacts.length, failed: 0 };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'contacts/bulk');
    throw error;
  }
};

// --- Interactions ---
export const addInteraction = async (contactId: string, interaction: Omit<Interaction, 'id' | 'date' | 'ownerId' | 'contactId'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  try {
    const docRef = await addDoc(collection(db, `contacts/${contactId}/interactions`), {
      ...interaction,
      contactId,
      ownerId: user.uid,
      date: serverTimestamp()
    });
    return { id: docRef.id, ...interaction };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `contacts/${contactId}/interactions`);
    throw error;
  }
};

export const fetchInteractions = async (contactId: string): Promise<Interaction[]> => {
  const q = query(
    collection(db, `contacts/${contactId}/interactions`),
    orderBy('date', 'desc')
  );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Interaction[];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `contacts/${contactId}/interactions`);
    throw error;
  }
};
