import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Phone, 
  Mail, 
  Calendar, 
  Tag, 
  Upload, 
  AlertCircle,
  X,
  History,
  FileText,
  UserPlus,
  Trash2
} from 'lucide-react';
import { 
  Contact, 
  ContactType, 
  subscribeToContacts, 
  createContact, 
  fetchContactTypes,
  updateContact,
  Interaction,
  fetchInteractions,
  addInteraction,
  bulkImportContacts
} from '../services/contactsService';
import { auth } from '../services/authService';
import Papa from 'papaparse';

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [types, setTypes] = useState<ContactType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(!!auth.currentUser);

  useEffect(() => {
    let unsubContacts: () => void = () => {};

    const unsubAuth = auth.onAuthStateChanged((user) => {
      setIsAuthenticated(!!user);
      if (user) {
        // Fetch Types
        fetchContactTypes().then(data => {
          setTypes(data);
        });
        
        // Subscribe to contacts
        unsubContacts = subscribeToContacts((data) => {
          setContacts(data);
          setIsLoading(false);
        });
      } else {
        setContacts([]);
        setIsLoading(false);
        if (unsubContacts) unsubContacts();
      }
    });

    return () => {
      unsubAuth();
      if (unsubContacts) unsubContacts();
    };
  }, []);

  const handleSignIn = async () => {
    try {
      const { googleSignIn } = await import('../services/authService');
      await googleSignIn();
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  const birthdaysNext7Days = contacts.filter(c => {
    if (!c.birthday) return false;
    const bDay = new Date(c.birthday);
    const today = new Date();
    today.setHours(0,0,0,0);
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    nextWeek.setHours(23,59,59,999);
    
    // Check if birthday (month/day) falls in next 7 days
    const bMonthDay = new Date(today.getFullYear(), bDay.getMonth(), bDay.getDate());
    if (bMonthDay < today) bMonthDay.setFullYear(today.getFullYear() + 1);
    
    return bMonthDay >= today && bMonthDay <= nextWeek;
  });

  const filteredContacts = contacts.filter(c => {
    const name = c.name || '';
    const email = c.email || '';
    const phone = c.phone || '';
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         phone.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesType = typeFilter === 'all' || c.typeId === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data as any[];
        // Map CSV fields to our Contact entity
        const contactsToImport = data.map(row => ({
          name: row.name || row.Name || row.nombre,
          email: row.email || row.Email || row.correo,
          phone: row.phone || row.Phone || row.telefono,
          typeId: typeFilter !== 'all' ? typeFilter : (types[0]?.id || ''),
          status: 'activo',
          notes: row.notes || row.Notes || row.notas,
        }));
        
        await bulkImportContacts(contactsToImport);
        alert('Importación finalizada');
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-10 space-y-8"
    >
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-white/10 pb-8">
        <div>
          <p className="text-[10px] text-brand-red font-bold uppercase tracking-[0.3em] mb-2">Relaciones y Leads</p>
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-display uppercase tracking-tight">Gestión de Contactos</h2>
            {isAuthenticated && birthdaysNext7Days.length > 0 && (
              <div className="flex items-center gap-2 bg-brand-red/10 px-3 py-1 border border-brand-red/20 animate-pulse">
                <Calendar className="w-3 h-3 text-brand-red" />
                <span className="text-[9px] font-black uppercase text-brand-red">{birthdaysNext7Days.length} Cumpleaños próximamente</span>
              </div>
            )}
          </div>
        </div>

        {isAuthenticated && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn-outline !py-2.5 !px-4 !text-[10px] flex items-center gap-2 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Importar CSV
              <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
            </label>
            <button 
              onClick={() => { setSelectedContact(null); setIsFormOpen(true); }}
              className="btn-primary !py-2.5 !px-5 !text-[10px] flex items-center gap-2"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Nuevo Contacto
            </button>
          </div>
        )}
      </header>

      {!isAuthenticated ? (
        <div className="bg-brand-navy-light border border-white/5 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-20 h-20 rounded-full bg-brand-red/10 flex items-center justify-center mb-8">
            <Users className="w-10 h-10 text-brand-red" />
          </div>
          <h3 className="text-xl font-display mb-4">Sincronización Requerida</h3>
          <p className="text-white/40 max-w-md mx-auto mb-10 leading-relaxed uppercase text-[10px] font-bold tracking-[0.2em]">
            Conectá tu cuenta de Google para gestionar tus contactos y leads de forma segura.
          </p>
          <button 
            onClick={handleSignIn}
            className="btn-primary !px-10"
          >
            Iniciar Sesión con Google
          </button>
        </div>
      ) : (
        <>
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row items-center gap-4 bg-brand-navy-light p-4 border border-white/5">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <input 
                type="text"
                placeholder="Buscar por nombre, email o teléfono..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-brand-navy border border-white/5 pl-12 pr-4 py-3 text-xs uppercase font-bold tracking-widest focus:border-brand-red/50 transition-colors placeholder:text-white/10 outline-none"
              />
            </div>
            
            <div className="flex items-center gap-2 w-full md:w-auto">
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-brand-navy border border-white/10 text-[10px] font-black uppercase tracking-widest px-4 py-3 outline-none focus:border-brand-red transition-all"
              >
                <option value="all">Todos los Estados</option>
                <option value="activo">Activo</option>
                <option value="contactado">Contactado</option>
                <option value="visita">Visita</option>
                <option value="negociacion">En Negociación</option>
                <option value="reserva">Reserva</option>
                <option value="cerrado">Cerrado</option>
                <option value="perdido">Perdido</option>
              </select>

              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-brand-navy border border-white/10 text-[10px] font-black uppercase tracking-widest px-4 py-3 outline-none focus:border-brand-red transition-all"
              >
                <option value="all">Todos los Tipos</option>
                {types.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Sincronizando Base de Datos...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1">
              <AnimatePresence mode="popLayout">
                {filteredContacts.map(contact => (
                  <ContactCard 
                    key={contact.id} 
                    contact={contact} 
                    type={types.find(t => t.id === contact.typeId)}
                    onClick={() => { setSelectedContact(contact); setIsFormOpen(true); }}
                  />
                ))}
              </AnimatePresence>
              
              {filteredContacts.length === 0 && (
                <div className="col-span-full py-20 bg-white/2 border border-dashed border-white/5 text-center flex flex-col items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-white/10 mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">No se encontraron contactos</p>
                  <button 
                    onClick={() => { setSearchQuery(''); setStatusFilter('all'); setTypeFilter('all'); }}
                    className="mt-6 text-brand-red text-[9px] font-black uppercase tracking-widest hover:underline"
                  >
                    Limpiar Filtros
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal / Side Panel implementation */}
      <AnimatePresence>
        {isFormOpen && (
          <ContactFormModal 
            contact={selectedContact}
            types={types}
            onClose={() => setIsFormOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ContactFormModal({ contact, types, onClose }: { contact: Contact | null, types: ContactType[], onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');
  const [formData, setFormData] = useState({
    name: contact?.name || '',
    phone: contact?.phone || '',
    email: contact?.email || '',
    typeId: contact?.typeId || types[0]?.id || '',
    source: contact?.source || '',
    birthday: contact?.birthday || '',
    notes: contact?.notes || '',
    status: contact?.status || 'activo' as const
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [newInteraction, setNewInteraction] = useState({ actionType: 'Llamada', description: '' });

  // Sync first type ID if not set
  useEffect(() => {
    if (!formData.typeId && types.length > 0) {
      setFormData(prev => ({...prev, typeId: types[0].id}));
    }
  }, [types]);

  useEffect(() => {
    if (contact?.id) {
      fetchInteractions(contact.id).then(setInteractions);
    }
  }, [contact]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (contact?.id) {
        await updateContact(contact.id, formData);
      } else {
        await createContact(formData);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddInteraction = async () => {
    if (!contact?.id || !newInteraction.description) return;
    setIsSubmitting(true);
    try {
      await addInteraction(contact.id, newInteraction);
      const updated = await fetchInteractions(contact.id);
      setInteractions(updated);
      setNewInteraction({ actionType: 'Llamada', description: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-brand-dark/95 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        className="w-full max-w-4xl bg-brand-navy border border-white/10 shadow-2xl overflow-hidden flex flex-col h-full max-h-[85vh]"
      >
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-brand-navy-light shrink-0">
          <div>
            <p className="text-[10px] text-brand-red font-bold uppercase tracking-[0.3em] mb-1">Perfil de Cliente</p>
            <h3 className="text-xl font-display uppercase">{contact ? contact.name : 'Nuevo Registro'}</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-brand-navy p-1 mr-4">
              <button 
                onClick={() => setActiveTab('details')}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'details' ? 'bg-brand-red text-white' : 'text-white/20 hover:text-white'}`}
              >
                Detalles
              </button>
              {contact && (
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-brand-red text-white' : 'text-white/20 hover:text-white'}`}
                >
                  Historial
                </button>
              )}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 transition-colors">
              <X className="w-5 h-5 text-white/20" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'details' ? (
            <>
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-10 scrollbar-hide">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Nombre Completo *</label>
                    <input 
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-brand-navy-light border border-white/5 px-4 py-3 text-xs focus:border-brand-red outline-none transition-all placeholder:text-white/10"
                      placeholder="Ej. Juan Pérez"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">WhatsApp / Teléfono</label>
                    <input 
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full bg-brand-navy-light border border-white/5 px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                      placeholder="+54 9 11 ..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Email</label>
                    <input 
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-brand-navy-light border border-white/5 px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Tipo de Contacto</label>
                    <select 
                      value={formData.typeId}
                      onChange={e => setFormData({...formData, typeId: e.target.value})}
                      className="w-full bg-brand-navy-light border border-white/5 px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                    >
                      {types.map(t => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Origen del Lead</label>
                    <input 
                      value={formData.source}
                      onChange={e => setFormData({...formData, source: e.target.value})}
                      className="w-full bg-brand-navy-light border border-white/5 px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                      placeholder="WhatsApp, Portal, Referido..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Cumpleaños</label>
                    <input 
                      type="date"
                      value={formData.birthday}
                      onChange={e => setFormData({...formData, birthday: e.target.value})}
                      className="w-full bg-brand-navy-light border border-white/5 px-4 py-3 text-xs focus:border-brand-red outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Estado de Gestión</label>
                  <div className="flex flex-wrap gap-2">
                    {['activo', 'contactado', 'visita', 'negociacion', 'reserva', 'cerrado', 'perdido'].map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setFormData({...formData, status: st as any})}
                        className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all ${formData.status === st ? 'bg-brand-red border-brand-red text-white' : 'bg-brand-navy-light border-white/5 text-white/20'}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Notas de Estrategia</label>
                  <textarea 
                    rows={6}
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    className="w-full bg-brand-navy-light border border-white/5 px-6 py-4 text-xs focus:border-brand-red outline-none transition-all resize-none leading-relaxed"
                    placeholder="Detalles sobre perfil del cliente, preferencias de zona, presupuesto..."
                  />
                </div>
              </form>

              <div className="p-8 border-t border-white/5 bg-brand-navy-light shrink-0 flex items-center justify-between">
                <button 
                  type="button" 
                  onClick={onClose}
                  className="text-[10px] font-black uppercase tracking-widest text-white/20 hover:text-white transition-colors"
                >
                  Cancelar Operación
                </button>
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="btn-primary !px-12"
                >
                  {isSubmitting ? 'Guardando...' : contact ? 'Actualizar Registro' : 'Confirmar Alta'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-hidden flex flex-col p-10 bg-brand-navy-light/30">
              <div className="bg-brand-navy p-6 border border-white/5 mb-10">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-brand-red mb-4">Registrar Nueva Interacción</h4>
                <div className="flex items-end gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2 mb-2">
                      {['Llamada', 'WhatsApp', 'Mail', 'Visita', 'ACM'].map(type => (
                        <button
                          key={type}
                          onClick={() => setNewInteraction({...newInteraction, actionType: type})}
                          className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest border rounded-full transition-all ${newInteraction.actionType === type ? 'bg-brand-red border-brand-red' : 'border-white/10 text-white/30'}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                    <input 
                      value={newInteraction.description}
                      onChange={e => setNewInteraction({...newInteraction, description: e.target.value})}
                      placeholder="Resumen de la acción realizada..."
                      className="w-full bg-brand-navy-light border border-white/10 px-4 py-3 text-xs outline-none focus:border-brand-red"
                    />
                  </div>
                  <button 
                    onClick={handleAddInteraction}
                    disabled={isSubmitting || !newInteraction.description}
                    className="p-3 bg-brand-red text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 pr-4 scrollbar-hide">
                {interactions.map((interaction, i) => (
                  <div key={interaction.id} className="relative pl-8 border-l border-white/10 pb-6 last:pb-0">
                    <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-brand-red shadow-[0_0_8px_rgba(206,28,43,0.5)]" />
                    <div className="bg-brand-navy border border-white/5 p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/60">{interaction.actionType}</span>
                        <span className="text-[10px] font-mono text-white/20">{interaction.date?.toDate ? interaction.date.toDate().toLocaleString() : (interaction.date ? new Date(interaction.date).toLocaleString() : 'Reciente')}</span>
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">{interaction.description}</p>
                    </div>
                  </div>
                ))}
                {interactions.length === 0 && (
                  <div className="py-20 text-center opacity-20">
                    <History className="w-10 h-10 mx-auto mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em]">Sin historial registrado</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function ContactCard({ contact, type, onClick }: { contact: Contact, type?: ContactType, onClick: () => void, key?: string }) {
  const statusColors: Record<string, string> = {
    activo: 'text-green-500 bg-green-500/5 border-green-500/20',
    contactado: 'text-indigo-500 bg-indigo-500/5 border-indigo-500/20',
    visita: 'text-purple-500 bg-purple-500/5 border-purple-500/20',
    negociacion: 'text-brand-orange bg-brand-orange/5 border-brand-orange/20',
    reserva: 'text-orange-500 bg-orange-500/5 border-orange-500/20',
    cerrado: 'text-brand-blue bg-brand-blue/5 border-brand-blue/20',
    perdido: 'text-white/30 bg-white/5 border-white/10',
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={onClick}
      className="group bg-brand-navy-light border border-white/5 p-6 hover:border-brand-red/30 transition-all cursor-pointer relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <MoreVertical className="w-4 h-4 text-white/30" />
      </div>

      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 bg-brand-navy border border-white/10 flex items-center justify-center text-xl font-display group-hover:border-brand-red transition-all">
          {contact.name.charAt(0)}
        </div>
        <div>
          <h3 className="text-sm font-display uppercase tracking-tight group-hover:text-brand-red transition-colors">{contact.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border ${statusColors[contact.status]}`}>
              {contact.status}
            </span>
            <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">
              {type?.label || 'Sin Tipo'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-6 border-t border-white/5">
        <div className="flex items-center gap-3 text-white/40 group-hover:text-white/70 transition-colors">
          <Phone className="w-3.5 h-3.5" />
          <span className="text-[10px] font-mono tracking-wider">{contact.phone || 'S/N'}</span>
        </div>
        <div className="flex items-center gap-3 text-white/40 group-hover:text-white/70 transition-colors">
          <Mail className="w-3.5 h-3.5" />
          <span className="text-[10px] font-mono tracking-wider truncate">{contact.email || 'S/E'}</span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[9px] font-black uppercase text-white/20 tracking-widest group-hover:text-brand-red transition-colors">
          <History className="w-3 h-3" />
          <span>Ver Historial</span>
        </div>
        <div className="text-[9px] font-mono text-white/10 uppercase">
          Act. {contact.updatedAt?.toDate ? contact.updatedAt.toDate().toLocaleDateString() : (contact.updatedAt ? new Date(contact.updatedAt).toLocaleDateString() : 'hoy')}
        </div>
      </div>
    </motion.div>
  );
}
