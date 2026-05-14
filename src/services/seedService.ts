import { collection, addDoc, getDocs, query, where, serverTimestamp, Timestamp, doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from './authService';

export const seedExampleData = async () => {
  const user = auth.currentUser;
  if (!user) return;

  console.log("Checking for example data seeding...");

  // 1. Seed Contacts/Leads
  const contactsQ = query(collection(db, 'contacts'), where('ownerId', '==', user.uid));
  const contactsSnap = await getDocs(contactsQ);
  if (contactsSnap.empty) {
    console.log("Seeding contacts...");
    const contacts = [
      { name: 'Juan Pérez', email: 'juan@example.com', phone: '11 2233-4455', status: 'activo', type: 'Vendedor', notes: 'Quiere tasación de depto en Belgrano.' },
      { name: 'María Garcia', email: 'maria@example.com', phone: '11 5566-7788', status: 'negociacion', type: 'Comprador', notes: 'Buscando 3 ambientes con balcón terraza.' },
      { name: 'Carlos Slim', email: 'carlos@example.com', phone: '11 9900-1122', status: 'contactado', type: 'Inversor', notes: 'Interesado en pozo zona norte.' },
      { name: 'Ana Frank', email: 'ana@example.com', phone: '11 3344-5566', status: 'perdido', type: 'Comprador', notes: 'No calificó para crédito hipotecario.' },
    ];

    for (const c of contacts) {
      await addDoc(collection(db, 'contacts'), {
        ...c,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }

  // 2. Seed Properties
  const propsQ = query(collection(db, 'properties'), where('ownerId', '==', user.uid));
  const propsSnap = await getDocs(propsQ);
  if (propsSnap.empty) {
    console.log("Seeding properties...");
    const properties = [
      { title: 'Penthouse Palermo', type: 'Departamento', price: 350000, zone: 'Palermo Soho', status: 'active', bedrooms: 3, bathrooms: 2, m2: 120 },
      { title: 'Casa Moderna Nordelta', type: 'Casa', price: 850000, zone: 'Nordelta', status: 'active', bedrooms: 4, bathrooms: 4, m2: 320 },
    ];

    for (const p of properties) {
      await addDoc(collection(db, 'properties'), {
        ...p,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
    }
  }

  // 3. Seed Financials
  const finQ = query(collection(db, 'financial_records'), where('ownerId', '==', user.uid));
  const finSnap = await getDocs(finQ);
  if (finSnap.empty) {
    console.log("Seeding financials...");
    const year = new Date().getFullYear();
    const month = new Date().getMonth();
    const financials = [
      { type: 'income', category: 'Commission', amount: 5000, amountUsd: 5000, currency: 'USD', description: 'Venta Depto 2 Amb', year, month, date: new Date().toISOString() },
      { type: 'expense', category: 'Marketing', amount: 300, amountUsd: 300, currency: 'USD', description: 'Publicidad Inmuebles24', year, month, date: new Date().toISOString() },
    ];

    for (const f of financials) {
      await addDoc(collection(db, 'financial_records'), {
        ...f,
        ownerId: user.uid,
        isClosed: false,
        createdAt: serverTimestamp()
      });
    }
  }

  // 4. Seed Operations
  const opQ = query(collection(db, 'closed_operations'), where('ownerId', '==', user.uid));
  const opSnap = await getDocs(opQ);
  if (opSnap.empty) {
    console.log("Seeding operations...");
    const operations = [
      { 
        propertyTitle: 'Depto 2 Amb Recoleta', propertyType: 'Departamento', zone: 'Recoleta', 
        buyerName: 'Roberto Gomez', sellerName: 'Estela Sur', closeDate: new Date().toISOString(),
        salePrice: 180000, totalCommission: 7200, agentNet: 3600, leadSource: 'portales',
        costs: [{ label: 'Fotos', amount: 150 }]
      }
    ];

    for (const op of operations) {
      await addDoc(collection(db, 'closed_operations'), {
        ...op,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
    }
  }

  // 5. Seed Agent Settings
  const settingsRef = doc(db, 'agent_settings', user.uid);
  const settingsSnap = await getDoc(settingsRef);
  if (!settingsSnap.exists()) {
    console.log("Seeding settings...");
    const settings = {
      availability: {
        mon: { start: '09:00', end: '18:00', active: true },
        tue: { start: '09:00', end: '18:00', active: true },
        wed: { start: '09:00', end: '18:00', active: true },
        thu: { start: '09:00', end: '18:00', active: true },
        fri: { start: '09:00', end: '18:00', active: true },
        sat: { start: '10:00', end: '13:00', active: false },
        sun: { start: '10:00', end: '13:00', active: false },
      },
      dailyPointsGoal: 500,
      updatedAt: serverTimestamp()
    };
    await setDoc(settingsRef, settings);
  }

  // 6. Seed Document Templates (Example)
  const templatesQ = query(collection(db, 'document_templates'), where('ownerId', '==', user.uid));
  const templatesSnap = await getDocs(templatesQ);
  if (templatesSnap.empty) {
    console.log("Seeding document templates...");
    const templates = [
      { 
        name: 'Autorización de Venta (Estándar)', 
        type: 'autorizacion', 
        fileUrl: '#', 
        variables: ['nombre_propietario', 'dni_propietario', 'domicilio_propietario', 'valor_venta', 'honorarios'],
        ownerId: user.uid,
        createdAt: serverTimestamp()
      },
      { 
        name: 'Reserva Ad Referendum', 
        type: 'reserva', 
        fileUrl: '#', 
        variables: ['nombre_comprador', 'dni_comprador', 'monto_reserva', 'fecha_escritura'],
        ownerId: user.uid,
        createdAt: serverTimestamp()
      }
    ];

    for (const t of templates) {
      await addDoc(collection(db, 'document_templates'), t);
    }
  }

  console.log("Seeding process finished.");
};
