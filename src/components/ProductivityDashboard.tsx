import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Calendar as CalendarIcon, 
  Trophy, 
  Flame, 
  Target, 
  ChevronRight,
  Clock,
  LayoutGrid,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, Achievement, subscribeToDailyTasks, completeTask, syncAutoTasks } from '../services/goalsService';
import { auth } from '../services/authService';
import GoalsManager from './GoalsManager';

const ProductivityDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([
    { code: 'first_op', title: 'Primera Sangre', description: 'Cerraste tu primera operación del mes', icon: '💰', unlockedAt: new Date() },
    { code: 'streak_5', title: 'Máquina de Seguimiento', description: '5 días seguidos de seguimientos completados', icon: '🔥', unlockedAt: null }
  ]);
  const [activeTab, setActiveTab] = useState<'daily' | 'upcoming' | 'goals'>('daily');

  useEffect(() => {
    syncAutoTasks();
    const unsub = subscribeToDailyTasks((newTasks) => {
      setTasks(newTasks);
    });
    return () => unsub();
  }, []);

  const stats = {
    weeklyProgress: 65,
    monthlyConversion: 12,
    currentStreak: 4,
    pointsToday: tasks.filter(t => t.status === 'completed').reduce((sum, t) => sum + t.points, 0),
    pointsGoal: 500
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 md:p-8 bg-brand-black min-h-screen text-white font-sans">
      
      {/* Sidebar de Indicadores */}
      <div className="lg:w-80 flex flex-col gap-6">
        <div className="bg-brand-navy/40 border border-white/5 p-6 rounded-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-brand-red/20 rounded-lg">
              <Target className="text-brand-red w-5 h-5" />
            </div>
            <h2 className="font-black uppercase tracking-tighter text-sm">Rendimiento</h2>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-[10px] uppercase font-bold text-white/40 mb-2">
                <span>Meta Diaria</span>
                <span>{stats.pointsToday} / {stats.pointsGoal} XP</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.pointsToday / stats.pointsGoal) * 100}%` }}
                  className="h-full bg-brand-red shadow-[0_0_15px_rgba(206,28,43,0.5)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <Flame className="w-5 h-5 text-orange-500 mb-1" />
                <div className="text-2xl font-black">{stats.currentStreak}</div>
                <div className="text-[10px] uppercase text-white/40 font-bold">Racha días</div>
              </div>
              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <Zap className="w-5 h-5 text-yellow-400 mb-1" />
                <div className="text-2xl font-black">{stats.weeklyProgress}%</div>
                <div className="text-[10px] uppercase text-white/40 font-bold">Eficiencia</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-brand-navy/40 border border-white/5 p-6 rounded-2xl">
          <h3 className="text-[10px] font-black uppercase text-white/40 mb-4 tracking-widest">Últimos Logros</h3>
          <div className="space-y-3">
            {achievements.map((ach) => (
              <div key={ach.code} className={`flex items-center gap-3 p-3 rounded-xl border ${ach.unlockedAt ? 'bg-white/5 border-white/10' : 'bg-transparent border-white/5 opacity-40'}`}>
                <span className="text-2xl">{ach.icon}</span>
                <div>
                  <div className="text-xs font-bold">{ach.title}</div>
                  <div className="text-[9px] text-white/50">{ach.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-8">
          <div className="flex gap-4">
            {(['daily', 'upcoming', 'goals'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-full transition-all ${
                  activeTab === tab 
                    ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20' 
                    : 'text-white/40 hover:text-white'
                }`}
              >
                {tab === 'daily' ? 'Hoy' : tab === 'upcoming' ? 'Calendario' : 'Metas'}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 text-[10px] font-black uppercase text-white/40 hover:text-brand-red transition-colors">
            <LayoutGrid className="w-4 h-4" />
            Configurar Horarios
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'daily' && (
            <motion.div 
              key="daily"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {tasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                  <CheckCircle2 className="w-12 h-12 text-white/10 mb-4" />
                  <p className="text-white/40 font-bold uppercase text-[10px] tracking-widest">¡Día completado! No hay tareas pendientes.</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <motion.div
                    layout
                    key={task.id}
                    className="group bg-brand-navy/60 hover:bg-brand-navy border border-white/5 p-5 rounded-2xl flex items-center gap-5 transition-all cursor-pointer"
                    onClick={() => task.id && completeTask(task.id, task.points)}
                  >
                    <div className="text-white/20 group-hover:text-brand-red transition-colors">
                      {task.status === 'completed' ? <CheckCircle2 className="text-green-500" /> : <Circle className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-sm ${
                          task.type === 'follow_up' ? 'bg-blue-500/20 text-blue-400' : 'bg-brand-red/20 text-brand-red'
                        }`}>
                          {task.type}
                        </span>
                        <span className="text-[10px] font-mono text-white/20 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {task.dueDate.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className={`font-bold text-sm ${task.status === 'completed' ? 'line-through text-white/20' : ''}`}>
                        {task.title}
                      </h4>
                      <p className="text-xs text-white/40">{task.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-brand-red font-black text-sm">+{task.points} XP</div>
                      <ChevronRight className="w-4 h-4 text-white/10 mt-2" />
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'goals' && (
            <motion.div 
              key="goals"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <GoalsManager />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProductivityDashboard;
