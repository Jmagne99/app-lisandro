import React, { useState, useEffect } from 'react';
import { 
  User, 
  Building2, 
  Target, 
  Clock, 
  Bell, 
  Shield, 
  Globe, 
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AgentGoalsSettings, fetchAgentSettings, saveAgentSettings } from '../services/goalsService';
import { auth } from '../services/authService';

const DAYS = [
  { id: 'mon', label: 'Lunes' },
  { id: 'tue', label: 'Martes' },
  { id: 'wed', label: 'Miércoles' },
  { id: 'thu', label: 'Jueves' },
  { id: 'fri', label: 'Viernes' },
  { id: 'sat', label: 'Sábado' },
  { id: 'sun', label: 'Domingo' }
];

const Settings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [settings, setSettings] = useState<AgentGoalsSettings>({
    availability: {
      mon: { start: '09:00', end: '18:00', active: true },
      tue: { start: '09:00', end: '18:00', active: true },
      wed: { start: '09:00', end: '18:00', active: true },
      thu: { start: '09:00', end: '18:00', active: true },
      fri: { start: '09:00', end: '18:00', active: true },
      sat: { start: '10:00', end: '13:00', active: false },
      sun: { start: '10:00', end: '13:00', active: false },
    },
    dailyPointsGoal: 500
  });

  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('gemini_api_key') || '');

  const [activeSection, setActiveSection] = useState<'profile' | 'business' | 'notifications' | 'security' | 'ai'>('profile');

  useEffect(() => {
    fetchAgentSettings()
      .then(data => {
        if (data) setSettings(data);
      })
      .catch(err => {
        console.error("Error loading settings:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveAgentSettings(settings);
      localStorage.setItem('gemini_api_key', geminiKey);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error(error);
      alert("Error al guardar configuraciones");
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    { id: 'profile', label: 'Perfil Personal', icon: User },
    { id: 'business', label: 'Reglas de Negocio', icon: Target },
    { id: 'ai', label: 'Inteligencia Artificial', icon: Globe },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
    { id: 'security', label: 'Seguridad', icon: Shield },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-4 md:p-8 bg-brand-black min-h-screen text-white">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-black uppercase tracking-tighter">Configuración del Sistema</h1>
          <p className="text-white/40 text-sm font-medium">Personaliza tu entorno de trabajo y herramientas de gamificación</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar de Navegación Local */}
          <div className="lg:col-span-1 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as any)}
                  className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${
                    activeSection === item.id 
                      ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20' 
                      : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                </button>
              );
            })}

            <div className="mt-8 p-6 bg-brand-navy/60 border border-white/5 rounded-3xl">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="text-brand-red w-4 h-4" />
                <span className="text-[10px] font-black uppercase text-brand-red tracking-widest">Soporte Técnico</span>
              </div>
              <p className="text-[10px] text-white/40 leading-relaxed">¿Necesitas ayuda con integraciones de terceros? Contacta a nuestro equipo de infraestructura.</p>
              <button className="mt-4 text-[10px] font-bold text-white hover:text-brand-red transition-colors underline">Abrir Ticket</button>
            </div>
          </div>

          {/* Área de Contenido Principal */}
          <div className="lg:col-span-3">
            <motion.div
              layout
              className="bg-brand-navy/40 border border-white/5 rounded-[40px] p-8 md:p-12 relative overflow-hidden"
            >
              <AnimatePresence mode="wait">
                {activeSection === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-8"
                  >
                    <div className="flex items-center gap-6 mb-8">
                      <div className="w-24 h-24 bg-brand-red rounded-3xl flex items-center justify-center text-3xl font-black relative group overflow-hidden cursor-pointer shadow-2xl shadow-brand-red/20">
                        {auth.currentUser?.email?.charAt(0).toUpperCase()}
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Plus className="text-white" size={24} />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter">Lisandro Korbs</h3>
                        <p className="text-white/40 text-sm">Agent ID: DK-{auth.currentUser?.uid.slice(0, 6)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-[10px] font-black uppercase text-white/40 mb-2 block">Nombre Completo</label>
                        <input className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-red transition-all" defaultValue="Lisandro Korbs" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-white/40 mb-2 block">E-mail Profesional</label>
                        <input className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-red opacity-50" defaultValue={auth.currentUser?.email || ''} disabled />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-white/40 mb-2 block">Teléfono / WhatsApp</label>
                        <input className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-red transition-all" defaultValue="+54 9 11 2233-4455" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-white/40 mb-2 block">Cargo / Rango</label>
                        <input className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-red transition-all" defaultValue="Top Producer Agent" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'ai' && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-10"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Globe className="text-brand-red" size={20} />
                      <h3 className="text-xl font-black uppercase tracking-tighter">AI Core Configuration</h3>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="bg-brand-navy p-8 border border-white/5 rounded-3xl">
                        <label className="text-[10px] font-black uppercase text-white/40 mb-4 block">Google Gemini API Key</label>
                        <div className="relative">
                          <input 
                            type="password"
                            value={geminiKey}
                            onChange={(e) => setGeminiKey(e.target.value)}
                            placeholder="Introduce tu clave AI de Google AI Studio..."
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-brand-red transition-all pr-12"
                          />
                          <Globe className="absolute right-4 top-1/2 -translate-y-1/2 text-white/10" size={18} />
                        </div>
                        <p className="mt-4 text-[10px] text-white/30 leading-relaxed">
                          Dimasi AI requiere una conexión con Google Gemini para funcionar. Puedes obtener tu clave gratis en <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-brand-red hover:underline">Google AI Studio</a>. Esta clave se guarda localmente en tu navegador.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-6 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-4">
                          <div className="w-10 h-10 bg-brand-red/10 rounded-xl flex items-center justify-center">
                            <Target className="text-brand-red" size={20} />
                          </div>
                          <div>
                            <h4 className="text-[10px] font-black uppercase mb-1">Modelo Seleccionado</h4>
                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Gemini 3.1 Pro</p>
                          </div>
                        </div>
                        <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-4">
                          <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                            <CheckCircle2 className="text-green-500" size={20} />
                          </div>
                          <div>
                            <h4 className="text-[10px] font-black uppercase mb-1">Estado de Conexión</h4>
                            <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">Activo y Listo</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'business' && (
                  <motion.div
                    key="business"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-10"
                  >
                    {/* Meta Diaria */}
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <Target className="text-brand-red" size={20} />
                        <h3 className="text-xl font-black uppercase tracking-tighter">Gamificación y Metas</h3>
                      </div>
                      <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                        <div className="flex justify-between items-end mb-6">
                          <div>
                            <p className="text-[10px] font-black uppercase text-brand-red mb-1">XP Diaria Objetivo</p>
                            <h4 className="text-2xl font-black">{settings.dailyPointsGoal} XP</h4>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-white/40 font-bold uppercase">Recomendado: 500 XP</span>
                          </div>
                        </div>
                        <input 
                          type="range" 
                          min="100" 
                          max="2000" 
                          step="50"
                          value={settings.dailyPointsGoal}
                          onChange={(e) => setSettings({...settings, dailyPointsGoal: Number(e.target.value)})}
                          className="w-full h-1.5 bg-white/10 rounded-full appearance-none accent-brand-red mb-4"
                        />
                        <p className="text-[10px] text-white/40 leading-relaxed">Subir la meta diaria desbloquea multiplicadores de XP más altos pero requiere una racha de cumplimiento más estricta.</p>
                      </div>
                    </div>

                    {/* Horarios de Disponibilidad */}
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <Clock className="text-brand-red" size={20} />
                        <h3 className="text-xl font-black uppercase tracking-tighter">Horarios y Gestión de Tiempo</h3>
                      </div>
                      <div className="space-y-3">
                        {DAYS.map((day) => {
                          const config = settings.availability[day.id];
                          return (
                            <div key={day.id} className="flex items-center gap-6 p-4 bg-white/5 rounded-2xl border border-white/5">
                              <div className="w-24">
                                <span className="text-[10px] font-black uppercase text-white/60">{day.label}</span>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  className="sr-only peer" 
                                  checked={config.active}
                                  onChange={(e) => {
                                    setSettings({
                                      ...settings,
                                      availability: {
                                        ...settings.availability,
                                        [day.id]: { ...config, active: e.target.checked }
                                      }
                                    });
                                  }}
                                />
                                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-red" />
                              </label>
                              
                              <div className={`flex items-center gap-3 transition-opacity ${config.active ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>
                                <input 
                                  type="time" 
                                  className="bg-brand-navy border border-white/10 rounded-lg px-2 py-1 text-xs outline-none" 
                                  value={config.start}
                                  onChange={(e) => {
                                    setSettings({
                                      ...settings,
                                      availability: {
                                        ...settings.availability,
                                        [day.id]: { ...config, start: e.target.value }
                                      }
                                    });
                                  }}
                                />
                                <span className="text-[10px] text-white/20 uppercase font-black">A</span>
                                <input 
                                  type="time" 
                                  className="bg-brand-navy border border-white/10 rounded-lg px-2 py-1 text-xs outline-none" 
                                  value={config.end}
                                  onChange={(e) => {
                                    setSettings({
                                      ...settings,
                                      availability: {
                                        ...settings.availability,
                                        [day.id]: { ...config, end: e.target.value }
                                      }
                                    });
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {(activeSection === 'notifications' || activeSection === 'security') && (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-20 text-center"
                  >
                    <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mb-6">
                      <Shield className="text-white/20 w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-black uppercase tracking-tighter mb-2">Módulo Restringido</h4>
                    <p className="text-xs text-white/40 max-w-xs">Esta sección requiere permisos de SuperAdmin o está en fase beta de implementación.</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Botón Flotante de Guardado */}
              <div className="mt-12 pt-8 border-t border-white/5 flex justify-end gap-4">
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 text-green-400 text-[10px] font-black uppercase tracking-widest"
                  >
                    <CheckCircle2 size={16} /> Configuración Guardada
                  </motion.div>
                )}
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-brand-red text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-red/90 transition-all shadow-xl shadow-brand-red/20 flex items-center gap-3 disabled:opacity-50"
                >
                  <Save size={18} />
                  {saving ? 'Guardando...' : 'Aplicar Cambios'}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
