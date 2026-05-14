import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  DollarSign, 
  Building2, 
  User, 
  Calendar,
  PieChart,
  Tag,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { saveOperation, OperationCost } from '../services/operationsService';

interface OperationFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const OperationForm: React.FC<OperationFormProps> = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [costs, setCosts] = useState<OperationCost[]>([{ label: '', amount: 0 }]);
  const [formData, setFormData] = useState({
    propertyTitle: '',
    propertyType: 'Departamento',
    zone: '',
    buyerName: '',
    sellerName: '',
    closeDate: new Date().toISOString().split('T')[0],
    salePrice: 0,
    totalCommission: 0,
    agentNet: 0,
    leadSource: 'portales' as any
  });

  const handleAddCost = () => setCosts([...costs, { label: '', amount: 0 }]);
  const handleRemoveCost = (index: number) => setCosts(costs.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveOperation({
        ...formData,
        costs: costs.filter(c => c.label && c.amount > 0)
      });
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Error al guardar la operación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-brand-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-brand-navy border border-white/10 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-black uppercase tracking-tighter">Registrar Operación Cerrada</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase text-brand-red tracking-widest">Datos del Activo</h3>
              <div>
                <label className="text-[10px] uppercase text-white/40 font-bold block mb-1">Propiedad</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 w-4 h-4 text-white/20" />
                  <input 
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-brand-red outline-none transition-all"
                    placeholder="Ej: PH Palermo Soho"
                    value={formData.propertyTitle}
                    onChange={e => setFormData({...formData, propertyTitle: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase text-white/40 font-bold block mb-1">Tipo</label>
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm outline-none"
                    value={formData.propertyType}
                    onChange={e => setFormData({...formData, propertyType: e.target.value})}
                  >
                    <option value="Departamento">Depto</option>
                    <option value="Casa">Casa</option>
                    <option value="Local">Local</option>
                    <option value="Terreno">Terreno</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase text-white/40 font-bold block mb-1">Zona</label>
                  <input 
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm outline-none"
                    placeholder="Barrio"
                    value={formData.zone}
                    onChange={e => setFormData({...formData, zone: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase text-brand-red tracking-widest">Partes y Origen</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase text-white/40 font-bold block mb-1">Vendedor</label>
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm outline-none"
                    value={formData.sellerName}
                    onChange={e => setFormData({...formData, sellerName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-white/40 font-bold block mb-1">Comprador</label>
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm outline-none"
                    value={formData.buyerName}
                    onChange={e => setFormData({...formData, buyerName: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase text-white/40 font-bold block mb-1">Origen del Lead</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm outline-none"
                  value={formData.leadSource}
                  onChange={e => setFormData({...formData, leadSource: e.target.value as any})}
                >
                  <option value="portales">Portales (Inmuebles24, Argenprop)</option>
                  <option value="referido">Referido / Red de Contactos</option>
                  <option value="organico">Orgánico / Web Propia</option>
                  <option value="redes">Redes Sociales</option>
                  <option value="otros">Otros</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
            <h3 className="text-[10px] font-black uppercase text-brand-red tracking-widest">Números de la Operación</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <label className="text-[10px] uppercase text-white/40 font-bold block mb-2">Precio de Cierre</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
                  <input 
                    type="number"
                    className="w-full bg-transparent border-b border-white/10 pb-1 pl-8 text-xl font-black outline-none"
                    value={formData.salePrice}
                    onChange={e => setFormData({...formData, salePrice: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <label className="text-[10px] uppercase text-white/40 font-bold block mb-2">Comisión Total</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
                  <input 
                    type="number"
                    className="w-full bg-transparent border-b border-white/10 pb-1 pl-8 text-xl font-black outline-none"
                    value={formData.totalCommission}
                    onChange={e => setFormData({...formData, totalCommission: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="bg-brand-red/10 p-4 rounded-2xl border border-brand-red/20">
                <label className="text-[10px] uppercase text-brand-red font-black block mb-2">Neto Agente</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-brand-red" />
                  <input 
                    type="number"
                    className="w-full bg-transparent border-b border-brand-red/20 pb-1 pl-8 text-xl font-black outline-none text-brand-red"
                    value={formData.agentNet}
                    onChange={e => setFormData({...formData, agentNet: Number(e.target.value)})}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase text-brand-red tracking-widest">Costos Directos (Publicidad, Fotos, etc.)</h3>
              <button 
                type="button"
                onClick={handleAddCost}
                className="flex items-center gap-1 text-[10px] font-black uppercase text-white/40 hover:text-white transition-colors"
              >
                <Plus size={14} /> Añadir Costo
              </button>
            </div>
            
            {costs.map((cost, idx) => (
              <div key={idx} className="flex gap-4 items-end">
                <div className="flex-1">
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-xs outline-none"
                    placeholder="Concepto (ej: Fotografía profesional)"
                    value={cost.label}
                    onChange={e => {
                      const newCosts = [...costs];
                      newCosts[idx].label = e.target.value;
                      setCosts(newCosts);
                    }}
                  />
                </div>
                <div className="w-32 relative">
                  <DollarSign className="absolute left-3 top-2.5 w-3 h-3 text-white/40" />
                  <input 
                    type="number"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-8 pr-4 text-xs outline-none"
                    value={cost.amount}
                    onChange={e => {
                      const newCosts = [...costs];
                      newCosts[idx].amount = Number(e.target.value);
                      setCosts(newCosts);
                    }}
                  />
                </div>
                <button type="button" onClick={() => handleRemoveCost(idx)} className="p-2 text-white/20 hover:text-brand-red"><X size={16} /></button>
              </div>
            ))}
          </div>

          <div className="pt-8">
            <button 
              disabled={loading}
              className="w-full bg-brand-red text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-red/90 transition-all shadow-xl shadow-brand-red/20 flex items-center justify-center gap-2"
            >
              {loading ? "Sincronizando..." : "Registrar Operación"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default OperationForm;
