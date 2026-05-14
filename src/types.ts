export type ContactType = 'propietario' | 'comprador' | 'referido' | 'colega' | 'contacto_frio';

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: ContactType;
  status: 'activo' | 'en_negociacion' | 'cerrado' | 'perdido';
  lastActivity: string;
  avatar?: string;
  tags: string[];
}

export type PropertyStatus = 'disponible' | 'en_captacion' | 'reservada' | 'vendida' | 'vencida';

export interface Property {
  id: string;
  address: string;
  type: 'departamento' | 'casa' | 'lote' | 'oficina' | 'local';
  price: number;
  currency: 'USD' | 'ARS';
  surface: number;
  rooms: number;
  status: PropertyStatus;
  ownerId: string;
  imageUrl: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  priority: 'alta' | 'media' | 'baja';
}

export interface FinancialMetric {
  month: string;
  income: number;
  expenses: number;
  margin: number;
}
