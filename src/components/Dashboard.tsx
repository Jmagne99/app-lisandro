import { useState } from 'react';
import { motion } from 'motion/react';
import { StatCard, TaskItem } from './DashboardComponents';
import { Activity, Clock, CheckCircle2, Calendar, Users } from 'lucide-react';
import { mockTasks } from '../lib/mockData';

export default function Dashboard() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-10 space-y-12"
    >
      {/* Header with Date Filter */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
        <div>
          <p className="text-[10px] text-brand-red font-bold uppercase tracking-[0.3em] mb-1">Métricas de Rendimiento</p>
          <h2 className="text-3xl font-display uppercase tracking-tight">Reporte General</h2>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-brand-navy-light p-2 border border-white/5">
            <Calendar className="w-4 h-4 text-brand-red ml-2" />
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <span className="text-[8px] text-white/40 uppercase font-black tracking-widest pl-1">Desde</span>
                <input 
                  type="date" 
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="bg-transparent text-[10px] uppercase font-bold focus:outline-none text-white px-1"
                />
              </div>
              <div className="w-4 h-px bg-white/10 self-center mt-2" />
              <div className="flex flex-col">
                <span className="text-[8px] text-white/40 uppercase font-black tracking-widest pl-1">Hasta</span>
                <input 
                  type="date" 
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="bg-transparent text-[10px] uppercase font-bold focus:outline-none text-white px-1"
                />
              </div>
            </div>
            { (dateFrom || dateTo) && (
              <button 
                onClick={() => { setDateFrom(''); setDateTo(''); }}
                className="text-[9px] uppercase font-black text-brand-red hover:text-white px-3 border-l border-white/10 transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>
          
          <div className="hidden lg:block h-10 w-px bg-white/5 mx-2" />
        </div>
      </header>

      {/* Stats Grid - High Impact like website */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
        <StatCard label="Leads Totales" value="1,248" icon={Users} color="text-brand-red" trend={15} />
        <StatCard label="Transacciones" value="284" icon={Activity} color="text-brand-red" trend={12} />
        <StatCard label="Días en Cartera (Promedio)" value="42" icon={Clock} color="text-brand-red" trend={-8} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Tasks Section with new styling */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-display">Trazabilidad de Ventas</h3>
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Estado actual</span>
          </div>
          <div className="space-y-1 bg-white/2 p-2">
            {mockTasks.map(task => (
              <TaskItem 
                key={task.id} 
                id={task.id}
                title={task.title}
                completed={task.completed}
                dueDate={task.dueDate}
                priority={task.priority}
              />
            ))}
          </div>
        </div>

        {/* Sidebar activity */}
        <div className="space-y-8">
          <div className="p-1">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-red">Historial de Eventos</h4>
              <span className="text-[9px] text-white/20 font-mono tracking-widest uppercase">Live View</span>
            </div>
            <div className="space-y-4">
              {[
                { user: 'Belen G.', time: '2m', text: 'Agenda visita en Property Palermo' },
                { user: 'Sistema', time: '1h', text: 'Nueva reserva confirmada - Lote 12' },
                { user: 'Lisandro K.', time: '3h', text: 'Actualizó precio en Cartera Premium' },
                { user: 'Bot WhatsApp', time: '5h', text: 'Lead entrante vía Campaña Meta' },
              ].map((activity, i) => (
                <div key={i} className="flex gap-4 items-start pb-6 border-b border-white/5 last:border-0 relative">
                  <div className="w-1.5 h-1.5 bg-brand-red mt-2 shrink-0 shadow-[0_0_8px_rgba(206,28,43,0.5)]" />
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-tight text-white/90">{activity.user}</p>
                    <p className="text-[11px] text-white/50 leading-relaxed mt-1">{activity.text}</p>
                    <p className="text-[9px] text-brand-red font-bold mt-2 uppercase tracking-tighter opacity-80">{activity.time} ago</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 border border-white/5 text-[9px] font-black uppercase tracking-[.3em] text-white/40 hover:bg-white/5 transition-colors">
              Ver Log Completo
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
