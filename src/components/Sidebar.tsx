import { 
  LucideIcon, 
  LayoutDashboard, 
  Layout, 
  Users, 
  Home, 
  FileText, 
  ClipboardList, 
  TrendingUp, 
  Trophy, 
  Settings, 
  LogOut, 
  Calendar 
} from 'lucide-react';
import { motion } from 'motion/react';
import { logout } from '../services/authService';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Tablero', icon: LayoutDashboard, color: 'text-brand-blue' },
  { id: 'leads', label: 'Leads (Pipeline)', icon: Layout, color: 'text-brand-red' },
  { id: 'calendar', label: 'Agendas y Tareas', icon: Calendar, color: 'text-brand-red' },
  { id: 'contacts', label: 'Contactos', icon: Users, color: 'text-brand-purple' },
  { id: 'properties', label: 'Propiedades', icon: Home, color: 'text-brand-green' },
  { id: 'documents', label: 'Documentos', icon: FileText, color: 'text-brand-orange' },
  { id: 'operations', label: 'Operaciones', icon: ClipboardList, color: 'text-brand-blue' },
  { id: 'finances', label: 'Finanzas', icon: TrendingUp, color: 'text-brand-green' },
  { id: 'gamification', label: 'Metas', icon: Trophy, color: 'text-brand-purple' },
];

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <aside className="w-20 md:w-72 h-screen bg-brand-navy flex flex-col items-center md:items-stretch py-8 sticky top-0 border-r border-white/5 overflow-hidden">
      <div className="px-8 mb-12 flex flex-col items-start gap-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center bg-brand-red text-white font-display text-xl">
            DK
          </div>
          <div className="hidden md:block">
            <h1 className="text-sm font-display tracking-tighter leading-none">DIMASI KORBS</h1>
            <p className="text-[10px] text-brand-red font-bold uppercase tracking-widest leading-none mt-1">Real Estate</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 transition-all relative group h-12 md:h-auto ${
                isActive 
                  ? 'bg-white/10 text-white' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
              id={`nav-item-${item.id}`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-brand-red"
                />
              )}
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-brand-red' : ''}`} />
              <span className={`text-xs font-display tracking-wider hidden md:block transition-all`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="px-4 space-y-2 border-t border-white/5 pt-8 mt-4">
        <div className="px-4 mb-4 hidden md:block">
          <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-bold">Admin Panel</p>
        </div>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-4 px-4 py-3 transition-all ${
            activeTab === 'settings' 
              ? 'bg-white/10 text-white' 
              : 'text-white/40 hover:text-brand-red hover:bg-white/5'
          }`}
        >
          <Settings className={`w-5 h-5 ${activeTab === 'settings' ? 'text-brand-red' : ''}`} />
          <span className="text-xs font-display tracking-wider hidden md:block">Configuración</span>
        </button>
        <button 
          onClick={() => logout()}
          className="w-full flex items-center gap-4 px-4 py-3 text-brand-red hover:bg-brand-red/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-xs font-display tracking-wider hidden md:block">Salir</span>
        </button>
      </div>
    </aside>
  );
}
