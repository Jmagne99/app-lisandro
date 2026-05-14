import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ArrowUpRight, 
  Filter, 
  Download, 
  Upload, 
  Database,
  BarChart3,
  Globe,
  Users
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { fetchOperations, ClosedOperation, bulkImportOperations } from '../services/operationsService';
import OperationForm from './OperationForm';
import Papa from 'papaparse';

const COLORS = ['#ce1c2b', '#3b82f6', '#10b981', '#f59e0b', '#6366f1'];

const OperationsDashboard: React.FC = () => {
  const [operations, setOperations] = useState<ClosedOperation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchOperations();
    setOperations(data);
    setLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        try {
          const formatted = results.data.map((row: any) => ({
            propertyTitle: row.propiedad || row.property || '',
            propertyType: row.tipo || 'Departamento',
            zone: row.zona || '',
            buyerName: row.comprador || '',
            sellerName: row.vendedor || '',
            closeDate: row.fecha || new Date().toISOString(),
            salePrice: Number(row.precio || 0),
            totalCommission: Number(row.comision || 0),
            agentNet: Number(row.neto || 0),
            leadSource: (row.origen || 'otros').toLowerCase(),
            costs: []
          }));
          await bulkImportOperations(formatted);
          loadData();
        } catch (error) {
          console.error(error);
          alert("Error importando CSV");
        }
      }
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  // Métricas Derivadas
  const totalVolume = operations.reduce((sum, op) => sum + op.salePrice, 0);
  const totalNet = operations.reduce((sum, op) => sum + op.agentNet, 0);
  
  const typeData = operations.reduce((acc: any[], op) => {
    const existing = acc.find(x => x.name === op.propertyType);
    if (existing) existing.value += 1;
    else acc.push({ name: op.propertyType, value: 1 });
    return acc;
  }, []);

  const sourceData = operations.reduce((acc: any[], op) => {
    const existing = acc.find(x => x.name === op.leadSource);
    if (existing) existing.value += op.agentNet;
    else acc.push({ name: op.leadSource, value: op.agentNet });
    return acc;
  }, []).sort((a,b) => b.value - a.value);

  const zoneData = operations.reduce((acc: any[], op) => {
    const existing = acc.find(x => x.name === op.zone);
    if (existing) existing.value += 1;
    else acc.push({ name: op.zone, value: 1 });
    return acc;
  }, []);

  return (
    <div className="p-4 md:p-8 space-y-8 bg-brand-black min-h-screen text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Business Intelligence</h1>
          <p className="text-white/40 text-sm font-medium">Análisis de operaciones y conversión de leads</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowForm(true)}
            className="bg-brand-red px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-brand-red/90 transition-all shadow-lg shadow-brand-red/20 flex items-center gap-2"
          >
            <Database size={16} /> Registrar Venta
          </button>
          <label className="bg-white/5 border border-white/10 p-3 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer">
            <Upload size={18} />
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Volumen Transado', value: `$${(totalVolume / 1000).toFixed(0)}k`, icon: TrendingUp, color: 'text-brand-red' },
          { label: 'Neto Agente (YTD)', value: `$${totalNet.toLocaleString()}`, icon: ArrowUpRight, color: 'text-green-400' },
          { label: 'Conversión Bookings', value: '12.4%', icon: BarChart3, color: 'text-blue-400' },
          { label: 'ROI Leads Orgánicos', value: '4.2x', icon: Globe, color: 'text-orange-400' }
        ].map((kpi, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-brand-navy/60 border border-white/5 p-6 rounded-3xl backdrop-blur-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-xl bg-white/5 ${kpi.color}`}>
                <kpi.icon size={20} />
              </div>
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Global</span>
            </div>
            <div className="text-3xl font-black">{kpi.value}</div>
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Rentabilidad por Canal */}
        <div className="lg:col-span-2 bg-brand-navy/40 border border-white/5 p-8 rounded-[40px]">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black uppercase tracking-tighter text-lg">Rentabilidad por Origen (Comisión Neta)</h3>
            <div className="flex gap-2">
              <span className="text-[10px] font-bold text-white/20 uppercase">Últimos 12 meses</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0A0E14', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mix de Propiedades */}
        <div className="bg-brand-navy/40 border border-white/5 p-8 rounded-[40px] flex flex-col">
          <h3 className="font-black uppercase tracking-tighter text-lg mb-8">Mix de Portfolio</h3>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0A0E14', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Embudo de Conversión (Simulated for visualization) */}
        <div className="bg-brand-navy/40 border border-white/5 p-8 rounded-[40px]">
          <h3 className="font-black uppercase tracking-tighter text-lg mb-8">Embudo de Performance</h3>
          <div className="space-y-6">
            {[
              { label: 'Leads Recibidos', value: 450, color: 'bg-blue-500', percent: 100 },
              { label: 'Calificados', value: 120, color: 'bg-indigo-500', percent: 65 },
              { label: 'Visitas Realizadas', value: 45, color: 'bg-brand-red', percent: 35 },
              { label: 'Cierres', value: operations.length, color: 'bg-green-500', percent: 12 }
            ].map((step, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-white/40">
                  <span>{step.label}</span>
                  <span className="text-white">{step.value}</span>
                </div>
                <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${step.percent}%` }}
                    className={`h-full ${step.label === 'Cierres' ? 'bg-gradient-to-r from-brand-red to-orange-500' : step.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Zona Analysis */}
        <div className="lg:col-span-2 bg-brand-navy/40 border border-white/5 p-8 rounded-[40px]">
          <h3 className="font-black uppercase tracking-tighter text-lg mb-8">Concentración por Zona</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={zoneData}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.4)" fontSize={10} width={80} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0A0E14', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="value" fill="#ce1c2b" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <AnimatePresence>
        {showForm && (
          <OperationForm 
            onClose={() => setShowForm(false)} 
            onSuccess={loadData}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default OperationsDashboard;
