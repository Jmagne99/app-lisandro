import { motion } from 'motion/react';
import { LayoutGrid, List, Map, Maximize2, BedDouble, Tag } from 'lucide-react';
import { mockProperties } from '../lib/mockData';

export default function Properties() {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      className="p-10 space-y-10"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="text-[10px] text-brand-red font-bold uppercase tracking-[0.3em] mb-2">Cartera Premium</p>
          <h2 className="text-3xl font-display">Propiedades</h2>
        </div>
        <div className="flex items-center gap-2 bg-brand-navy p-1">
          <button className="p-2 bg-brand-red text-white"><LayoutGrid className="w-4 h-4" /></button>
          <button className="p-2 text-white/40 hover:text-white"><List className="w-4 h-4" /></button>
          <button className="p-2 text-white/40 hover:text-white"><Map className="w-4 h-4" /></button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {mockProperties.map((prop) => (
          <motion.div 
            key={prop.id}
            whileHover={{ y: -6 }}
            className="bg-brand-navy-light border border-white/5 overflow-hidden group hover:border-brand-red/50 transition-all duration-500"
          >
            <div className="relative h-64 overflow-hidden">
              <img 
                src={prop.imageUrl} 
                alt={prop.address} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-transparent to-transparent opacity-80" />
              
              <div className="absolute top-6 left-6">
                <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] shadow-2xl ${
                  prop.status === 'disponible' ? 'bg-brand-red text-white' :
                  prop.status === 'reservada' ? 'bg-white text-brand-navy' :
                  'bg-white/20 text-white backdrop-blur-md'
                }`}>
                  {prop.status}
                </span>
              </div>
              
              <div className="absolute bottom-6 left-6">
                <p className="text-2xl font-display text-white tracking-tighter">
                  <span className="text-brand-red mr-1">{prop.currency}</span>
                  {prop.price.toLocaleString()}
                </p>
              </div>
            </div>
            
            <div className="p-8">
              <h4 className="font-display text-lg text-white mb-4 leading-tight">{prop.address}</h4>
              <div className="flex items-center gap-6">
                <div className="flex flex-col">
                  <span className="text-[9px] text-white/30 uppercase font-bold tracking-widest mb-1">Superficie</span>
                  <div className="flex items-center gap-2 font-display text-xs">
                    <Maximize2 className="w-3 h-3 text-brand-red" />
                    <span>{prop.surface} m²</span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-white/30 uppercase font-bold tracking-widest mb-1">Ambientes</span>
                  <div className="flex items-center gap-2 font-display text-xs">
                    <BedDouble className="w-3 h-3 text-brand-red" />
                    <span>{prop.rooms} Amb</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-white/5 border border-white/10 flex items-center justify-center text-[8px] font-bold text-white/40">
                    DK
                  </div>
                  <span className="text-[9px] text-white/40 uppercase tracking-widest border-l border-white/10 pl-3">Corredor Norte</span>
                </div>
                <button className="text-[10px] font-display text-brand-red hover:underline tracking-widest uppercase">Ver Ficha</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
