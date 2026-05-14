import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as CalendarIcon, Clock, MapPin, Plus, RefreshCw, LogIn, CheckCircle2, Circle } from 'lucide-react';
import { googleSignIn, getAccessToken, initAuth, auth } from '../services/authService';
import { fetchCalendarEvents, CalendarEvent } from '../services/calendarService';
import { fetchGoogleTasks, GoogleTask } from '../services/tasksService';
import CalendarView from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

export default function Calendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<GoogleTask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGoogleToken, setHasGoogleToken] = useState(false);
  const [user, setUser] = useState(auth.currentUser);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  
  const [newEvent, setNewEvent] = useState({
    summary: '',
    description: '',
    startTime: '09:00',
    endTime: '10:00',
    location: ''
  });

  const [newTask, setNewTask] = useState({
    title: '',
    notes: '',
    due: new Date().toISOString().split('T')[0],
    urgency: 'medium' as 'low' | 'medium' | 'high'
  });

  useEffect(() => {
    initAuth(
      (user, token) => {
        setUser(user);
        if (token) {
          setHasGoogleToken(true);
          loadData(token);
        } else {
          setHasGoogleToken(false);
        }
      },
      () => {
        setUser(null);
        setHasGoogleToken(false);
      }
    );
  }, []);

  const loadData = async (token: string) => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [fetchedEvents, fetchedTasks] = await Promise.all([
        fetchCalendarEvents(token),
        fetchGoogleTasks(token)
      ]);
      setEvents(fetchedEvents);
      setTasks(fetchedTasks);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setHasGoogleToken(true);
        loadData(result.token);
      }
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getAccessToken() || sessionStorage.getItem('google_access_token');
    if (!token) return;

    try {
      const [year, month, day] = [selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()];
      const [startH, startM] = newEvent.startTime.split(':').map(Number);
      const [endH, endM] = newEvent.endTime.split(':').map(Number);

      const start = new Date(year, month, day, startH, startM).toISOString();
      const end = new Date(year, month, day, endH, endM).toISOString();

      const { createCalendarEvent } = await import('../services/calendarService');
      await createCalendarEvent(token, {
        summary: newEvent.summary,
        description: newEvent.description,
        location: newEvent.location,
        start: { dateTime: start },
        end: { dateTime: end }
      });

      setIsFormOpen(false);
      setNewEvent({ summary: '', description: '', startTime: '09:00', endTime: '10:00', location: '' });
      loadData(token);
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Error al crear el evento. Por favor intenta de nuevo.');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getAccessToken() || sessionStorage.getItem('google_access_token');
    if (!token) return;

    try {
      const { createGoogleTask } = await import('../services/tasksService');
      
      // Prefix title with urgency emoji for visual distinction in Google Tasks
      const urgencyIcons = { low: '🔵', medium: '🟡', high: '🔴' };
      const urgencyLabel = { low: 'Baja', medium: 'Media', high: 'Alta' };
      
      await createGoogleTask(token, '@default', {
        title: `${urgencyIcons[newTask.urgency]} ${newTask.title}`,
        notes: `Prioridad: ${urgencyLabel[newTask.urgency]}\n\n${newTask.notes}`,
        due: new Date(newTask.due).toISOString()
      });

      setIsTaskFormOpen(false);
      setNewTask({ title: '', notes: '', due: new Date().toISOString().split('T')[0], urgency: 'medium' });
      loadData(token);
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Error al crear la tarea. Por favor intenta de nuevo.');
    }
  };

  const filteredEvents = events.filter(event => {
    const eventStart = event.start.dateTime || event.start.date;
    if (!eventStart) return false;
    const eventDate = new Date(eventStart);
    
    // For all-day events, the Google API returns 'YYYY-MM-DD' which might be interpreted as UTC
    // We should compare dates carefully
    if (event.start.date) {
      // Create a local date from the YYYY-MM-DD string
      const [y, m, d] = event.start.date.split('-').map(Number);
      const localEventDate = new Date(y, m - 1, d);
      return localEventDate.toDateString() === selectedDate.toDateString();
    }

    return eventDate.toDateString() === selectedDate.toDateString();
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-10 space-y-10"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="text-[10px] text-brand-red font-bold uppercase tracking-[0.3em] mb-2">Plataforma Omnicanal</p>
          <h2 className="text-3xl font-display uppercase">Agendas y Tareas</h2>
        </div>
        
        <div className="flex items-center gap-4">
          {!hasGoogleToken ? (
            <button 
              onClick={handleSignIn}
              className="btn-primary !flex items-center gap-3 !px-6"
            >
              <LogIn className="w-4 h-4" />
              Conectar Google Calendar
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <button 
                onClick={() => getAccessToken().then(token => token && loadData(token))}
                className="p-3 bg-brand-navy-light border border-white/10 hover:border-brand-red transition-all group"
              >
                <RefreshCw className={`w-4 h-4 text-white/40 group-hover:text-brand-red ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button 
                onClick={() => setIsTaskFormOpen(true)}
                className="btn-outline !py-3 !px-6"
              >
                <Plus className="w-4 h-4 inline mr-2 text-brand-red" />
                Nueva Tarea
              </button>
              <button 
                onClick={() => setIsFormOpen(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Agendar Evento
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Event Creation Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-brand-navy/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-brand-navy-light border border-white/10 p-10 shadow-2xl"
            >
              <h3 className="text-2xl font-display uppercase mb-8">Agendar Nuevo Evento</h3>
              <form onSubmit={handleCreateEvent} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Título del Evento</label>
                  <input 
                    required
                    type="text"
                    value={newEvent.summary}
                    onChange={e => setNewEvent({...newEvent, summary: e.target.value})}
                    placeholder="Ej: Visita Propiedad Recoleta"
                    className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold uppercase tracking-widest focus:border-brand-red outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Hora Inicio</label>
                    <input 
                      type="time"
                      value={newEvent.startTime}
                      onChange={e => setNewEvent({...newEvent, startTime: e.target.value})}
                      className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold focus:border-brand-red outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Hora Fin</label>
                    <input 
                      type="time"
                      value={newEvent.endTime}
                      onChange={e => setNewEvent({...newEvent, endTime: e.target.value})}
                      className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold focus:border-brand-red outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Ubicación</label>
                  <input 
                    type="text"
                    value={newEvent.location}
                    onChange={e => setNewEvent({...newEvent, location: e.target.value})}
                    placeholder="Calle, Ciudad o Mapa"
                    className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold outline-none focus:border-brand-red"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Descripción</label>
                  <textarea 
                    value={newEvent.description}
                    onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                    className="w-full bg-brand-navy border border-white/5 p-4 text-xs outline-none focus:border-brand-red min-h-[100px]"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="btn-outline flex-1">Cancelar</button>
                  <button type="submit" className="btn-primary flex-1">Crear Evento</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Task Creation Modal */}
      <AnimatePresence>
        {isTaskFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTaskFormOpen(false)}
              className="absolute inset-0 bg-brand-navy/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-brand-navy-light border border-white/10 p-10 shadow-2xl"
            >
              <h3 className="text-2xl font-display uppercase mb-8">Crear Nueva Tarea</h3>
              <form onSubmit={handleCreateTask} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Título de la Tarea</label>
                  <input 
                    required
                    type="text"
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                    placeholder="Ej: Llamar a cliente por reserva"
                    className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold uppercase tracking-widest focus:border-brand-red outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Fecha de Vencimiento</label>
                    <input 
                      type="date"
                      value={newTask.due}
                      onChange={e => setNewTask({...newTask, due: e.target.value})}
                      className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold focus:border-brand-red outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Urgencia</label>
                    <select 
                      value={newTask.urgency}
                      onChange={e => setNewTask({...newTask, urgency: e.target.value as any})}
                      className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold focus:border-brand-red outline-none appearance-none"
                    >
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Descripción / Notas</label>
                  <textarea 
                    value={newTask.notes}
                    onChange={e => setNewTask({...newTask, notes: e.target.value})}
                    placeholder="Detalles adicionales sobre la tarea..."
                    className="w-full bg-brand-navy border border-white/5 p-4 text-xs outline-none focus:border-brand-red min-h-[100px]"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsTaskFormOpen(false)} className="btn-outline flex-1">Cancelar</button>
                  <button type="submit" className="btn-primary flex-1">Crear Tarea</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {!hasGoogleToken ? (
        <div className="bg-brand-navy-light border border-white/5 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-20 h-20 rounded-full bg-brand-red/10 flex items-center justify-center mb-8">
            <CalendarIcon className="w-10 h-10 text-brand-red" />
          </div>
          <h3 className="text-xl font-display mb-4">Sincronización Requerida</h3>
          <p className="text-white/40 max-w-md mx-auto mb-10 leading-relaxed uppercase text-[10px] font-bold tracking-[0.2em]">
            Conectá tu cuenta de Google para gestionar tus citas inmobiliarias y tareas directamente desde Lisandro DK CRM.
          </p>
          <button 
            onClick={handleSignIn}
            className="btn-primary !px-10"
          >
            Autorizar Acceso
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1">
          {/* Calendar Left */}
          <div className="lg:col-span-4 bg-brand-navy-light border border-white/5 p-8">
            <CalendarView 
              onChange={(val) => setSelectedDate(val as Date)} 
              value={selectedDate}
              className="custom-calendar-style"
              tileContent={({ date, view }) => {
                if (view === 'month') {
                  const dayEvents = events.filter(e => {
                    const start = e.start.dateTime || e.start.date;
                    if (!start) return false;
                    return new Date(start).toDateString() === date.toDateString();
                  });
                  const dayTasks = tasks.filter(t => t.due && new Date(t.due).toDateString() === date.toDateString());
                  
                  if (dayEvents.length > 0 || dayTasks.length > 0) {
                    return (
                      <div className="flex justify-center gap-0.5 mt-1">
                        {dayEvents.length > 0 && <div className="w-1 h-1 rounded-full bg-brand-red" />}
                        {dayTasks.length > 0 && <div className="w-1 h-1 rounded-full bg-brand-blue" />}
                      </div>
                    );
                  }
                }
                return null;
              }}
            />
            
            <div className="mt-10 pt-8 border-t border-white/5">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-red mb-6">Próximas Tareas</h4>
              <div className="space-y-4">
                {tasks.slice(0, 10).map(task => (
                  <div key={task.id} className="flex items-start gap-4 group">
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-white/20 mt-0.5 group-hover:text-brand-red transition-colors cursor-pointer" />
                    )}
                    <div>
                      <p className={`text-xs font-bold ${task.status === 'completed' ? 'text-white/20 line-through' : 'text-white'}`}>{task.title}</p>
                      {task.due && (
                        <p className="text-[9px] text-white/40 uppercase font-mono mt-1">{new Date(task.due).toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="text-[10px] text-white/20 uppercase font-bold tracking-widest italic">No hay tareas pendientes</p>
                )}
              </div>
            </div>
          </div>

          {/* Agenda Right */}
          <div className="lg:col-span-8 bg-brand-navy/30 border border-white/5 p-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-end gap-4">
                <h3 className="text-5xl font-display tracking-tighter">{selectedDate.getDate()}</h3>
                <div className="pb-1">
                  <p className="text-xs font-black uppercase text-brand-red leading-none">{selectedDate.toLocaleDateString('es-AR', { weekday: 'long' })}</p>
                  <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest mt-1">{selectedDate.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
              <span className="text-[10px] text-white/20 uppercase font-black tracking-[0.2em]">{filteredEvents.length} Eventos</span>
            </div>

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {filteredEvents.map(event => (
                  <motion.div 
                    key={event.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="group bg-brand-navy-light p-6 border-l-2 border-brand-red hover:bg-white/5 transition-all"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-sm font-display uppercase tracking-tight group-hover:text-brand-red transition-colors">{event.summary}</h4>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-white/40 group-hover:text-white transition-colors">
                        <Clock className="w-3 h-3" />
                        <span>
                          {event.start.dateTime 
                            ? new Date(event.start.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : 'Todo el día'}
                        </span>
                      </div>
                    </div>
                    {event.description && <p className="text-xs text-white/40 mb-4 line-clamp-2 leading-relaxed">{event.description}</p>}
                    {event.location && (
                      <div className="flex items-center gap-2 text-[10px] text-brand-red font-bold uppercase tracking-widest">
                        <MapPin className="w-3 h-3" />
                        <span>{event.location}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredEvents.length === 0 && (
                <div className="py-20 text-center border border-dashed border-white/5 opacity-40">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em]">Agenda libre para esta fecha</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
