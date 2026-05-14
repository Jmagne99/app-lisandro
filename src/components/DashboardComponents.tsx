import { LucideIcon, TrendingUp, TrendingDown, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: number;
  icon: LucideIcon;
  color: string;
}

export function StatCard({ label, value, trend, icon: Icon, color }: StatCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-brand-navy-light p-10 border border-white/5 flex flex-col items-center text-center group"
    >
      <div className="mb-6 opacity-40 group-hover:opacity-100 transition-opacity">
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <p className="text-4xl lg:text-5xl font-display tracking-tighter mb-2">{value}</p>
        <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">{label}</h3>
        {trend !== undefined && (
          <div className={`mt-4 inline-flex items-center gap-1 text-[10px] font-bold ${trend >= 0 ? 'text-green-500' : 'text-brand-red'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}% vs MES ANTERIOR
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface TaskItemProps {
  key?: string;
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  priority: 'alta' | 'media' | 'baja';
}

export function TaskItem({ title, dueDate, completed, priority }: TaskItemProps) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-white/5 last:border-0 group cursor-pointer hover:bg-white/5 transition-colors px-6">
      <div className={`w-4 h-4 border flex items-center justify-center transition-all ${
        completed ? 'bg-brand-red border-brand-red' : 'border-white/20'
      }`}>
        {completed && <CheckCircle2 className="w-3 h-3 text-white" />}
      </div>
      <div className="flex-1">
        <p className={`text-xs font-bold tracking-tight ${completed ? 'text-white/20 line-through' : 'text-white'}`}>{title}</p>
        <div className="flex items-center gap-2 mt-1">
          <Clock className="w-3 h-3 text-white/20" />
          <span className="text-[9px] text-white/30 font-bold uppercase tracking-wider">{dueDate}</span>
        </div>
      </div>
      <span className={`text-[8px] uppercase tracking-[0.2em] font-black px-2 py-1 ${
        priority === 'alta' ? 'bg-brand-red text-white' : 'bg-white/10 text-white/40'
      }`}>
        {priority}
      </span>
    </div>
  );
}
