import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  X, 
  Sparkles,
  Zap,
  TrendingUp,
  BrainCircuit,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getGeminiAdvisorResponse, ChatMessage } from '../services/geminiService';
import { fetchActiveContacts } from '../services/contactsService';
import { fetchActiveProperties } from '../services/propertiesService';
import { fetchAllFinancialRecords } from '../services/financeService';

const AIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: 'Hola Lisandro. Soy Dimasi AI, tu consultor estratégico. Tengo acceso a tus datos de clientes, propiedades y finanzas. ¿En qué puedo ayudarte a potenciar tu inmobiliaria hoy?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Gather context for the AI
      const [contacts, properties, finances] = await Promise.all([
        fetchActiveContacts(),
        fetchActiveProperties(),
        fetchAllFinancialRecords()
      ]);

      const context = { 
        contacts: contacts.map(c => ({ name: c.name, status: c.status, email: c.email, notes: c.notes })),
        properties: properties.map(p => ({ title: p.title, zone: p.zone, price: p.price, status: p.status })),
        finances: finances.slice(0, 10).map(f => ({ type: f.type, amount: f.amountUsd, category: f.category }))
      };

      const response = await getGeminiAdvisorResponse([...messages, userMessage], context);
      
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Hubo un error al procesar tu solicitud. Asegúrate de tener configurada tu API Key." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-brand-red rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.4)] z-[60] group border-4 border-brand-navy"
      >
        <div className="absolute inset-0 bg-brand-red rounded-full animate-ping opacity-20" />
        <Bot className="text-white group-hover:rotate-12 transition-transform" size={28} />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 w-full md:w-[450px] h-full bg-brand-navy-light/95 backdrop-blur-2xl border-l border-white/10 shadow-[-20px_0_60px_rgba(0,0,0,0.5)] z-[70] flex flex-col font-sans text-white border-b border-brand-red/50"
          >
            {/* Header */}
            <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0 bg-brand-navy/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-brand-red/10 rounded-2xl flex items-center justify-center relative border border-brand-red/20">
                  <BrainCircuit className="text-brand-red" size={24} />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-brand-navy-light animate-pulse" />
                </div>
                <div>
                  <h2 className="text-xl font-display uppercase tracking-tight italic">Dimasi AI</h2>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-brand-red uppercase tracking-widest">Growth Advisor</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-brand-red transition-colors group"
              >
                <X size={20} className="group-hover:rotate-90 transition-transform" />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
            >
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[90%] p-5 rounded-[2rem] text-sm leading-relaxed shadow-xl ${
                    msg.role === 'user' 
                      ? 'bg-brand-red text-white rounded-tr-none' 
                      : 'bg-white/5 text-white/80 border border-white/10 rounded-tl-none backdrop-blur-sm'
                  }`}>
                    {msg.content.split('\n').map((line, idx) => (
                      <p key={idx} className={idx > 0 ? "mt-2" : ""}>{line}</p>
                    ))}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-5 rounded-[2rem] rounded-tl-none">
                    <div className="flex gap-2">
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-2 h-2 bg-brand-red rounded-full" />
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }} className="w-2 h-2 bg-brand-red rounded-full" />
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }} className="w-2 h-2 bg-brand-red rounded-full" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Section */}
            <div className="p-8 border-t border-white/5 space-y-6 bg-brand-navy/50">
              <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                {[
                  { label: 'Sugerir Estrategia', icon: TrendingUp },
                  { label: 'Analizar Leads', icon: Zap },
                  { label: 'Propiedades VIP', icon: Sparkles }
                ].map(chip => (
                  <button 
                    key={chip.label}
                    onClick={() => setInputValue(chip.label + ": ")}
                    className="shrink-0 px-4 py-2 bg-white/5 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-brand-red/20 border border-white/10 flex items-center gap-2 transition-all whitespace-nowrap"
                  >
                    <chip.icon size={12} className="text-brand-red" />
                    {chip.label}
                  </button>
                ))}
              </div>
              <div className="relative group">
                <input 
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Mensaje para Dimasi AI..."
                  className="w-full bg-brand-black border border-white/10 rounded-3xl px-6 py-5 text-sm focus:outline-none focus:border-brand-red transition-all pr-16 shadow-inner text-white placeholder:text-white/20"
                />
                <button 
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isLoading}
                  className="absolute right-3 top-3 w-12 h-12 bg-brand-red rounded-2xl flex items-center justify-center hover:bg-brand-red-dark transition-all disabled:opacity-30 shadow-lg"
                >
                  <Send size={18} className="text-white fill-white" />
                </button>
              </div>
              <p className="text-center text-[8px] text-white/20 font-bold uppercase tracking-[0.2em]">IA Estratégica certificada para Dimasi Korbs</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;
