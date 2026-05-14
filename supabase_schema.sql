-- SQL para crear las tablas en Supabase
-- Ejecuta esto en el SQL Editor de tu proyecto Supabase

-- 1. Tabla de Contactos
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  type_id TEXT, -- Relación con tipos de contacto
  status TEXT CHECK (status IN ('activo', 'negociacion', 'cerrado', 'perdido')),
  email TEXT,
  phone TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabla de Interacciones
CREATE TABLE IF NOT EXISTS interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL,
  action_type TEXT NOT NULL,
  description TEXT,
  date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabla de Finanzas (Libro Diario)
CREATE TABLE IF NOT EXISTS financial_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL,
  type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(15, 2) NOT NULL,
  currency TEXT CHECK (currency IN ('USD', 'ARS')) NOT NULL,
  exchange_rate NUMERIC(15, 2),
  amount_usd NUMERIC(15, 2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  is_closed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tabla de Meses Cerrados (Auditoría)
CREATE TABLE IF NOT EXISTS closed_months (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  total_income NUMERIC(15, 2) NOT NULL,
  total_expenses NUMERIC(15, 2) NOT NULL,
  net_margin NUMERIC(15, 2) NOT NULL,
  closed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(owner_id, year, month)
);

-- Habilitar Row Level Security (RLS) para seguridad
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE closed_months ENABLE ROW LEVEL SECURITY;

-- Crear políticas básicas: cada usuario solo ve su propia data
CREATE POLICY "Users can only access their own contacts" ON contacts FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Users can only access their own interactions" ON interactions FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Users can only access their own finances" ON financial_records FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Users can only access their own summaries" ON closed_months FOR ALL USING (auth.uid() = owner_id);
