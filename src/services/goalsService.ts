import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp, 
  doc, 
  updateDoc,
  getDoc,
  setDoc,
  getDocs,
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './authService';

export interface AgentGoalsSettings {
  availability: {
    [key: string]: { start: string; end: string; active: boolean };
  };
  dailyPointsGoal: number;
}

export interface Task {
  id?: string;
  title: string;
  description: string;
  dueDate: any;
  status: 'pending' | 'completed';
  type: 'follow_up' | 'expiration' | 'manual';
  points: number;
  ownerId: string;
  sourceId?: string; // ID del contacto o propiedad relacionado
  calendarEventId?: string;
}

export interface Achievement {
  id?: string;
  code: string;
  title: string;
  description: string;
  unlockedAt: any;
  icon: string;
}

export interface BusinessGoal {
  id?: string;
  type: 'revenue' | 'listings' | 'sales' | 'calls';
  targetValue: number;
  currentValue: number;
  deadline: any;
  title: string;
  bonusXP: number;
  status: 'active' | 'completed' | 'failed';
}

// 1. Configuraciones del Agente (Disponibilidad)
export const fetchActiveGoals = async (): Promise<BusinessGoal[]> => {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = query(
      collection(db, 'business_goals'), 
      where('ownerId', '==', user.uid),
      where('status', '==', 'active')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as BusinessGoal));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'business_goals');
    return [];
  }
};
export const fetchAgentSettings = async (): Promise<AgentGoalsSettings | null> => {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const settingsRef = doc(db, 'agent_settings', user.uid);
    const snap = await getDoc(settingsRef);
    if (snap.exists()) {
      return snap.data() as AgentGoalsSettings;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `agent_settings/${user.uid}`);
    return null;
  }
};

export const saveAgentSettings = async (settings: AgentGoalsSettings) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  
  try {
    const settingsRef = doc(db, 'agent_settings', user.uid);
    await setDoc(settingsRef, { ...settings, updatedAt: serverTimestamp() }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `agent_settings/${user.uid}`);
  }
};

// 2. Generar Tareas Automáticas (Sync con base de datos existente)
export const syncAutoTasks = async () => {
  const user = auth.currentUser;
  if (!user) return;

  const today = new Date();
  today.setHours(10, 0, 0, 0);

  // Intentamos buscar contactos para generar tareas de seguimiento
  const contactsQ = query(collection(db, 'contacts'), where('ownerId', '==', user.uid), limit(3));
  const contactsSnap = await getDocs(contactsQ);
  
  const tasksCol = collection(db, 'tasks');
  const existingTasksQ = query(tasksCol, where('ownerId', '==', user.uid), where('status', '==', 'pending'));
  const existingSnap = await getDocs(existingTasksQ);

  if (existingSnap.empty && !contactsSnap.empty) {
    for (const docSnap of contactsSnap.docs) {
      const contact = docSnap.data();
      await addDoc(tasksCol, {
        title: `Seguimiento: ${contact.name}`,
        description: `Llamar para verificar interés en nuevas propiedades.`,
        dueDate: Timestamp.fromDate(new Date(today.getTime() + Math.random() * 3600000 * 4)),
        status: 'pending',
        type: 'follow_up',
        points: 50,
        ownerId: user.uid,
        sourceId: docSnap.id
      });
    }
  }
};

// 3. Sistema de Logros
export const checkAchievements = async (userId: string) => {
  // Lógica para verificar rachas o volumen de ventas
  // Por ahora devolvemos los desbloqueados
  const q = query(collection(db, 'achievements'), where('ownerId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Achievement);
};

// 4. Suscripción a Tareas del Día (Sincronización con disponibilidad)
export const subscribeToDailyTasks = (callback: (tasks: Task[]) => void) => {
  const user = auth.currentUser;
  if (!user) return () => {};

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const q = query(
    collection(db, 'tasks'),
    where('ownerId', '==', user.uid),
    where('dueDate', '>=', Timestamp.fromDate(today)),
    orderBy('dueDate', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Task[];
    callback(tasks);
  });
};

export const completeTask = async (taskId: string, points: number) => {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, {
    status: 'completed',
    completedAt: serverTimestamp()
  });
  
  // Aquí dispararíamos la lógica de gamificación (incrementar puntos del usuario)
};
