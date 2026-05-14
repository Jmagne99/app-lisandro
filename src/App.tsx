import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Contacts from './components/Contacts';
import Properties from './components/Properties';
import Finances from './components/Finances';
import Calendar from './components/Calendar';
import ProductivityDashboard from './components/ProductivityDashboard';
import OperationsDashboard from './components/OperationsDashboard';
import LeadPipeline from './components/LeadPipeline';
import Settings from './components/Settings';
import { AnimatePresence, motion } from 'motion/react';
import { Construction, Bell, Search, BarChart3, Layout } from 'lucide-react';
import { auth } from './services/authService';
import { onAuthStateChanged, User } from 'firebase/auth';
import { seedExampleData } from './services/seedService';
import LegalDocuments from './components/LegalDocuments';
import LoginPage from './components/LoginPage';
import AIAssistant from './components/AIAssistant';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      if (authUser) {
        seedExampleData();
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'contacts': return <Contacts />;
      case 'leads': return <LeadPipeline />;
      case 'properties': return <Properties />;
      case 'finances': return <Finances />;
      case 'operations': return <OperationsDashboard />;
      case 'calendar': return <Calendar />;
      case 'documents': return <LegalDocuments />;
      case 'gamification': return <ProductivityDashboard />;
      case 'settings': return <Settings />;
      default: return (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center p-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-brand-red/10 flex items-center justify-center mb-6">
            <Construction className="text-brand-red w-8 h-8" />
          </div>
          <h2 className="text-xl font-display mb-2">Módulo en Desarrollo</h2>
          <p className="text-white/50 max-w-sm">Estamos construyendo esta funcionalidad para completar el CRM integral de Lisandro DK.</p>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className="mt-8 text-brand-red font-display text-sm hover:underline uppercase tracking-widest"
          >
            Volver al Tablero
          </button>
        </motion.div>
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-bg-dark text-gray-100 selection:bg-brand-red/30 overflow-x-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Top Bar - Branding First */}
        <header className="h-20 bg-brand-navy border-b border-white/5 px-10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-6">
            <div className="relative group hidden md:block">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-brand-red transition-colors" />
              <input 
                type="text" 
                placeholder="Busca propiedades, clientes..." 
                className="bg-transparent pl-8 pr-4 py-2 text-xs focus:outline-none w-64 uppercase font-bold tracking-widest placeholder:text-white/10"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="hidden lg:flex items-center gap-2 btn-primary !py-2 !px-4 !text-[10px]">
              Quiero vender
            </button>
            <div className="h-6 w-px bg-white/10 mx-2" />
            <button className="text-white/40 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-brand-red rounded-full border-2 border-brand-navy shadow-sm" />
            </button>
            <button className="flex items-center gap-3 group">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-display leading-none">Lisandro Korbs</p>
                <p className="text-[9px] text-brand-red font-bold uppercase tracking-widest leading-none mt-1">Admin</p>
              </div>
              <div className="w-10 h-10 bg-brand-navy-light text-white font-display flex items-center justify-center border border-white/10 group-hover:border-brand-red transition-all">
                L
              </div>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scroll-smooth">
          <div className="max-w-[1600px] mx-auto">
            <AnimatePresence mode="wait">
              {renderContent()}
            </AnimatePresence>
          </div>
        </div>
      </main>
      <AIAssistant />
    </div>
  );
}

