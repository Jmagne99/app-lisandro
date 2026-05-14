import React, { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  Award, 
  Flag,
  Calendar,
  Plus,
  ArrowUpRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { BusinessGoal, fetchActiveGoals } from '../services/goalsService';

const GoalsManager: React.FC = () => {
  const [goals, setGoals] = useState<BusinessGoal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveGoals().then(data => {
      setGoals(data);
      setLoading(false);
    });
  }, []);

  // Mock goals si no hay en la base
  const displayGoals = goals.length > 0 ? goals : [
    { 
      id: '1', title: 'Objetivo de Facturación Q2', type: 'revenue', 
      targetValue: 50000, currentValue: 32500, bonusXP: 2500, 
      deadline: new Date(2024, 5, 30), status: 'active' 
    },
    { 
      id: '2', title: 'Captaciones Exclusivas', type: 'listings', 
      targetValue: 10, currentValue: 7, bonusXP: 1200, 
      deadline: new Date(2024, 4, 31), status: 'active' 
    }
  ] as BusinessGoal[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tighter">Mis Metas</h2>
          <p className="text-xs text-white/40">Objetivos estratégicos y recompensas</p>
        </div>
        <button className="p-2 bg-brand-red rounded-lg hover:bg-brand-red/80 transition-colors">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayGoals.map((goal) => {
          const progress = (goal.currentValue / goal.targetValue) * 100;
          return (
            <motion.div 
              key={goal.id}
              whileHover={{ y: -5 }}
              className="bg-brand-navy/40 border border-white/5 p-6 rounded-2xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Target size={80} />
              </div>
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] font-black bg-white/5 px-2 py-1 rounded text-brand-red uppercase tracking-widest mb-2 inline-block">
                    {goal.type === 'revenue' ? 'Facturación' : 'Volumen'}
                  </span>
                  <h3 className="font-bold text-lg leading-tight">{goal.title}</h3>
                </div>
                <div className="text-right">
                  <div className="text-xs font-black text-brand-red">+{goal.bonusXP} XP</div>
                  <div className="text-[10px] text-white/20 font-mono">BONUS</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-white/40 italic">Progreso</span>
                  <span>{progress.toFixed(0)}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-brand-red to-orange-500"
                  />
                </div>
                <div className="flex justify-between items-end mt-4">
                  <div>
                    <div className="text-xl font-black">
                      {goal.type === 'revenue' ? `$${goal.currentValue.toLocaleString()}` : goal.currentValue}
                      <span className="text-white/20 text-sm font-normal ml-1">/ {goal.type === 'revenue' ? `$${goal.targetValue.toLocaleString()}` : goal.targetValue}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-white/40 font-bold uppercase">
                    <Calendar className="w-3 h-3" />
                    vence {new Date(goal.deadline).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Racha y Motivación */}
      <div className="bg-gradient-to-br from-brand-red/20 to-transparent border border-brand-red/20 p-8 rounded-3xl flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand-red font-black uppercase text-xs tracking-widest">
            <TrendingUp className="w-4 h-4" />
            Rendimiento Top
          </div>
          <h4 className="text-xl font-bold">Estás en el top 5% de la oficina</h4>
          <p className="text-sm text-white/60">Completa 2 ventas más para desbloquear el rango "Diamond Agent".</p>
        </div>
        <Award size={64} className="text-brand-red opacity-50" />
      </div>
    </div>
  );
};

export default GoalsManager;
