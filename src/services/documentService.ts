import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './authService';

export interface DocumentTemplate {
  id?: string;
  name: string;
  type: 'autorizacion' | 'reserva' | 'aceptacion' | 'boleto' | 'adenda';
  fileUrl: string;
  variables: string[];
}

export interface LegalDocument {
  id?: string;
  title: string;
  type: string;
  propertyId: string;
  contactIds: string[];
  data: any;
  fileUrl?: string;
  status: 'draft' | 'signed' | 'archived';
  createdAt?: any;
}

export const generateDocx = async (templateFile: File, data: any): Promise<Blob> => {
  const formData = new FormData();
  formData.append('template', templateFile);
  formData.append('data', JSON.stringify(data));

  const response = await fetch('/api/generate-docx', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to generate document');
  }

  return await response.blob();
};

export const fetchTemplates = async (): Promise<DocumentTemplate[]> => {
  const user = auth.currentUser;
  if (!user) return [];
  
  try {
    const q = query(collection(db, 'document_templates'), where('ownerId', '==', user.uid));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as DocumentTemplate));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'document_templates');
    return [];
  }
};

export const saveGeneratedDocument = async (docData: Omit<LegalDocument, 'id'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  try {
    await addDoc(collection(db, 'legal_documents'), {
      ...docData,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'legal_documents');
  }
};

export const fetchLegalDocuments = async (propertyId?: string): Promise<LegalDocument[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    let q = query(collection(db, 'legal_documents'), where('ownerId', '==', user.uid));
    if (propertyId) {
      q = query(q, where('propertyId', '==', propertyId));
    }
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as LegalDocument));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'legal_documents');
    return [];
  }
};
