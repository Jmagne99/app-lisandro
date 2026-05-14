import React, { useState, useEffect } from 'react';
import { 
  MoreVertical, 
  Plus, 
  MessageSquare, 
  Phone, 
  Calendar,
  GripVertical,
  Filter,
  Search,
  X,
  UserPlus,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Contact, subscribeToContacts, updateContact, createContact } from '../services/contactsService';
import { fetchOperations } from '../services/operationsService';

const STAGES = [
  { id: 'activo', label: 'Nuevos / Activos', color: 'bg-blue-500' },
  { id: 'contactado', label: 'Contactados', color: 'bg-indigo-500' },
  { id: 'visita', label: 'Visita Programada', color: 'bg-purple-500' },
  { id: 'negociacion', label: 'En Negociación', color: 'bg-brand-red' },
  { id: 'reserva', label: 'Reserva / Seña', color: 'bg-orange-500' },
  { id: 'cerrado', label: 'Cerrados', color: 'bg-green-500' },
  { id: 'perdido', label: 'No Compró', color: 'bg-white/20' }
];

const LeadPipeline: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState('activo');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    notes: '',
    typeId: '1' // Default Vendedor
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToContacts((data) => {
      setContacts(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const moveLead = async (id: string, newStatus: string) => {
    try {
      await updateContact(id, { status: newStatus as any });
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    
    setIsSubmitting(true);
    setError(null);
    try {
      await createContact({
        ...formData,
        status: selectedStage as any,
        source: 'Pipeline Manual',
        birthday: ''
      });
      setIsModalOpen(false);
      setFormData({ name: '', phone: '', email: '', notes: '', typeId: '1' });
    } catch (e: any) {
      console.error('Error creating lead:', e);
      let message = 'Error al crear el lead. Verifica tu conexión o permisos.';
      try {
        const errObj = JSON.parse(e.message);
        message = `Error (${errObj.operationType} en ${errObj.path}): ${errObj.error}`;
      } catch {
        message = e.message || message;
      }
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 bg-brand-black min-h-screen text-white">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter">Pipeline de Ventas</h1>
          <p className="text-xs text-white/40 font-bold uppercase tracking-widest">Gestión de Leads y Seguimiento</p>
        </div>
        <div className="flex gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/20" />
            <input 
              type="text" 
              placeholder="Buscar lead..."
              className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs outline-none focus:border-brand-red"
            />
          </div>
          <button 
            onClick={() => { setSelectedStage('activo'); setIsModalOpen(true); }}
            className="bg-brand-red p-2.5 rounded-xl shadow-lg shadow-brand-red/20 hover:scale-105 transition-transform"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide">
        {STAGES.map((stage) => {
          const stageLeads = contacts.filter(c => c.status === stage.id);
          
          return (
            <div key={stage.id} className="flex-shrink-0 w-80 flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-white/60">{stage.label}</h3>
                  <span className="text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded text-white/40">{stageLeads.length}</span>
                </div>
                <MoreVertical size={14} className="text-white/20" />
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-3 min-h-[600px] flex flex-col gap-3">
                <AnimatePresence>
                  {stageLeads.map((lead) => (
                    <motion.div
                      layout
                      key={lead.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      whileHover={{ y: -2 }}
                      className="bg-brand-navy/80 border border-white/10 p-4 rounded-2xl shadow-sm hover:border-white/20 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[9px] font-black uppercase bg-white/5 px-2 py-1 rounded text-white/60">
                          {lead.typeId === '1' ? 'Vendedor' : lead.typeId === '2' ? 'Comprador' : 'Interesado'}
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {STAGES.filter(s => s.id !== stage.id).map(s => (
                            <button 
                              key={s.id}
                              onClick={(e) => { e.stopPropagation(); moveLead(lead.id!, s.id); }}
                              className={`w-4 h-4 rounded-full ${s.color} hover:ring-2 ring-white/20`}
                              title={`Mover a ${s.label}`}
                            />
                          ))}
                        </div>
                      </div>

                      <h4 className="font-bold text-sm mb-1">{lead.name}</h4>
                      <p className="text-[10px] text-white/40 line-clamp-2 mb-4">{lead.notes || 'Sin notas adicionales...'}</p>

                      <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-auto">
                        <div className="flex -space-x-2">
                          <div className="w-5 h-5 rounded-full bg-brand-red flex items-center justify-center text-[8px] border border-brand-navy">{lead.name.substring(0, 2).toUpperCase()}</div>
                        </div>
                        <div className="flex gap-3 text-white/20">
                          <MessageSquare size={14} className="hover:text-blue-400" />
                          <Phone size={14} className="hover:text-green-400" />
                          <Calendar size={14} className="hover:text-brand-red" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                <button 
                  onClick={() => { setSelectedStage(stage.id); setIsModalOpen(true); }}
                  className="w-full py-4 border border-dashed border-white/5 rounded-2xl text-[9px] font-black uppercase tracking-widest text-white/20 hover:text-white/40 hover:bg-white/5 transition-all mt-2"
                >
                  + Añadir Lead
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-brand-navy border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight italic">Nuevo Lead</h3>
                  <p className="text-[10px] text-brand-red font-bold uppercase tracking-widest">Añadiendo a {STAGES.find(s => s.id === selectedStage)?.label}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X size={20} className="text-white/40" />
                </button>
              </div>

              <form onSubmit={handleCreateLead} className="p-6 space-y-4">
                {error && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase tracking-tight">
                    <AlertCircle size={14} />
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Nombre Completo</label>
                  <input 
                    autoFocus
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="Ej: Claudio Garcia"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Teléfono</label>
                    <input 
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      placeholder="+54 ..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Tipo</label>
                    <select 
                      value={formData.typeId}
                      onChange={e => setFormData({...formData, typeId: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                    >
                      <option value="1">Vendedor</option>
                      <option value="2">Comprador</option>
                      <option value="4">Referido</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Email</label>
                  <input 
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="correo@ejemplo.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/40 ml-1">Notas Rápidas</label>
                  <textarea 
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    rows={3}
                    placeholder="¿Qué busca? ¿Qué ofrece?..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-brand-red outline-none transition-all resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting || !formData.name}
                  className="w-full bg-brand-red py-4 rounded-xl flex items-center justify-center gap-2 font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-red/20 hover:bg-brand-red-dark transition-all disabled:opacity-50 mt-4"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <UserPlus size={16} />
                      Crear Lead
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeadPipeline;
