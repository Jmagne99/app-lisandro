import { Contact, Property, Task, FinancialMetric } from '../types';

export const mockContacts: Contact[] = [
  {
    id: '1',
    name: 'Roberto Gómez',
    email: 'roberto.g@email.com',
    phone: '+54 11 4567 8910',
    type: 'propietario',
    status: 'activo',
    lastActivity: '2026-05-10',
    tags: ['Premium', 'Urgente']
  },
  {
    id: '2',
    name: 'Ana Martínez',
    email: 'ana.m@email.com',
    phone: '+54 11 1234 5678',
    type: 'comprador',
    status: 'en_negociacion',
    lastActivity: '2026-05-12',
    tags: ['Departamento', 'Palermo']
  },
  {
    id: '3',
    name: 'Carlos Pérez',
    email: 'carlos.p@email.com',
    phone: '+54 11 9876 5432',
    type: 'colega',
    status: 'activo',
    lastActivity: '2026-05-08',
    tags: ['Inmobiliaria Norte']
  },
  {
    id: '4',
    name: 'Elena Rodríguez',
    email: 'elena.r@email.com',
    phone: '+54 11 2222 3333',
    type: 'referido',
    status: 'cerrado',
    lastActivity: '2026-05-05',
    tags: ['Casa', 'Olivos']
  }
];

export const mockProperties: Property[] = [
  {
    id: 'p1',
    address: 'Av. Libertador 2450',
    type: 'departamento',
    price: 350000,
    currency: 'USD',
    surface: 120,
    rooms: 3,
    status: 'disponible',
    ownerId: '1',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800'
  },
  {
    id: 'p2',
    address: 'Calle Gorriti 5600',
    type: 'departamento',
    price: 185000,
    currency: 'USD',
    surface: 65,
    rooms: 2,
    status: 'reservada',
    ownerId: '2',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800'
  },
  {
    id: 'p3',
    address: 'Quinta Residencial Olivos',
    type: 'casa',
    price: 850000,
    currency: 'USD',
    surface: 450,
    rooms: 6,
    status: 'en_captacion',
    ownerId: '4',
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?q=80&w=800'
  }
];

export const mockTasks: Task[] = [
  { id: 't1', title: 'Llamar a Roberto por tasación', dueDate: '2026-05-13', completed: false, priority: 'alta' },
  { id: 't2', title: 'Actualizar fotos Av. Libertador', dueDate: '2026-05-14', completed: false, priority: 'media' },
  { id: 't3', title: 'Firma de reserva Gorriti', dueDate: '2026-05-13', completed: true, priority: 'alta' },
  { id: 't4', title: 'Seguimiento campaña Instagram', dueDate: '2026-05-15', completed: false, priority: 'baja' }
];

export const mockFinancials: FinancialMetric[] = [
  { month: 'Ene', income: 15000, expenses: 4500, margin: 10500 },
  { month: 'Feb', income: 12000, expenses: 4200, margin: 7800 },
  { month: 'Mar', income: 25000, expenses: 5100, margin: 19900 },
  { month: 'Abr', income: 18000, expenses: 4800, margin: 13200 },
  { month: 'May', income: 22000, expenses: 5300, margin: 16700 }
];
