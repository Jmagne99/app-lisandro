import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Plus, 
  ChevronRight, 
  AlertCircle,
  Lock,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCcw,
  BadgeDollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../services/authService';
import { 
  FinancialType, 
  FinancialCategory, 
  FinancialRecord, 
  ClosedMonth,
  Currency,
  addFinancialRecord, 
  fetchAllFinancialRecords,
  fetchClosedMonths,
  closeMonth
} from '../services/financeService';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip
} from 'recharts';

const Finances: React.FC = () => {
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [closedMonths, setClosedMonths] = useState<ClosedMonth[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formType, setFormType] = useState<FinancialType>(FinancialType.INCOME);
  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);
  
  // Exchange Rate Management
  const [exchangeRate, setExchangeRate] = useState<number>(() => {
    const saved = localStorage.getItem('current_exchange_rate');
    return saved ? parseFloat(saved) : 1000;
  });
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [tempRate, setTempRate] = useState(exchangeRate.toString());

  const [formData, setFormData] = useState({
    amount: '',
    currency: Currency.USD,
    category: FinancialCategory.COMMISSION,
    date: new Date().toISOString().split('T')[0],
    description: '',
    closingValue: ''
  });

  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) {
        loadData();
      } else {
        setIsLoading(false);
      }
    });
    return () => unsub();
  }, [selectedYear]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [allRecords, fetchedClosed] = await Promise.all([
        fetchAllFinancialRecords(),
        fetchClosedMonths()
      ]);
      setRecords(allRecords);
      setClosedMonths(fetchedClosed);
    } catch (error) {
      console.error('Error loading finance data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRate = () => {
    const newRate = parseFloat(tempRate);
    if (!isNaN(newRate) && newRate > 0) {
      setExchangeRate(newRate);
      localStorage.setItem('current_exchange_rate', newRate.toString());
      setIsEditingRate(false);
    }
  };

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const stats = useMemo(() => {
    const monthRecords = records.filter(r => r.year === currentYear && r.month === currentMonth);
    const income = monthRecords.filter(r => r.type === FinancialType.INCOME).reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
    const expenses = monthRecords.filter(r => r.type === FinancialType.EXPENSE).reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
    return {
      income,
      expenses,
      margin: income - expenses,
      marginPercent: Math.abs(income) > 0 ? ((income - expenses) / income) * 100 : 0
    };
  }, [records, currentYear, currentMonth]);

  const chartData = useMemo(() => {
    return months.map((m, i) => {
      const monthIdx = i + 1;
      const filtered = records.filter(r => r.year === selectedYear && r.month === monthIdx);
      const inc = filtered.filter(r => r.type === FinancialType.INCOME).reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
      const exp = filtered.filter(r => r.type === FinancialType.EXPENSE).reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
      return { name: m, income: inc, expenses: exp, margin: inc - exp };
    });
  }, [records, selectedYear]);

  const heatmapData = useMemo(() => {
    const availableYears = Array.from(new Set(records.map(r => Number(r.year)))).sort((a, b) => Number(b) - Number(a));
    if (!availableYears.includes(currentYear)) availableYears.push(currentYear);
    
    return availableYears.map(y => {
      const monthValues = months.map((_, i) => {
        const m = i + 1;
        return records
          .filter(r => r.year === y && r.month === m && r.type === FinancialType.INCOME)
          .reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
      });
      return { year: y, months: monthValues };
    });
  }, [records, currentYear]);

  const topMonths = useMemo(() => {
    const groups: Record<string, number> = {};
    records.forEach(r => {
      if (r.type === FinancialType.INCOME) {
        const key = `${r.year}-${r.month}`;
        groups[key] = (groups[key] || 0) + (Number(r.amountUsd) || 0);
      }
    });
    
    return Object.entries(groups)
      .map(([key, amount]) => {
        const [y, m] = key.split('-').map(Number);
        return { year: y, month: months[m-1], amount };
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);
  }, [records]);

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const dateObj = new Date(formData.date);
    const amount = parseFloat(formData.amount);
    
    // Calculate USD value
    const amountUsd = formData.currency === Currency.USD 
      ? amount 
      : amount / exchangeRate;

    try {
      await addFinancialRecord({
        type: formType,
        category: formData.category,
        amount: amount,
        currency: formData.currency,
        exchangeRate: formData.currency === Currency.ARS ? exchangeRate : undefined,
        amountUsd: amountUsd,
        date: formData.date,
        description: formData.description,
        year: dateObj.getFullYear(),
        month: dateObj.getMonth() + 1
      });
      setIsFormOpen(false);
      setFormData({ 
        amount: '', 
        currency: Currency.USD,
        category: FinancialCategory.COMMISSION, 
        date: new Date().toISOString().split('T')[0], 
        description: '', 
        closingValue: '' 
      });
      loadData();
    } catch (error) {
      alert('Error al guardar el registro');
    }
  };

  const handleCloseMonth = async () => {
    try {
      await closeMonth(currentYear, currentMonth, records);
      setIsClosingModalOpen(false);
      loadData();
    } catch (error) {
      alert('Error al cerrar el mes');
    }
  };

  const formatCurrency = (val: number, currency: Currency = Currency.USD) => {
    return new Intl.NumberFormat('es-AR', { 
      style: 'currency', 
      currency: currency === Currency.USD ? 'USD' : 'ARS',
      minimumFractionDigits: 0
    }).format(val);
  };

  const getHeatmapColor = (val: number, max: number) => {
    if (val === 0) return 'bg-white/5';
    const intensity = Math.min(Math.ceil((val / (max || 1)) * 4), 4);
    switch(intensity) {
      case 1: return 'bg-brand-red/20';
      case 2: return 'bg-brand-red/40';
      case 3: return 'bg-brand-red/60';
      case 4: return 'bg-brand-red/90';
      default: return 'bg-white/5';
    }
  };

  const maxBilling: number = Math.max(...records.map(r => r.type === FinancialType.INCOME ? Number(r.amountUsd) : 0), 1000);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-4 md:p-8 space-y-12"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-white/5">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <p className="text-[10px] text-brand-red font-bold uppercase tracking-[0.3em]">Gestión Financiera</p>
            <div className="flex items-center gap-2 px-2 py-1 bg-white/5 border border-white/10 rounded-sm">
              <BadgeDollarSign className="w-3 h-3 text-white/40" />
              {isEditingRate ? (
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    value={tempRate}
                    onChange={e => setTempRate(e.target.value)}
                    className="bg-transparent text-[10px] font-bold w-12 outline-none border-b border-brand-red"
                  />
                  <button onClick={handleUpdateRate} className="text-[8px] uppercase font-black text-green-500">Ok</button>
                </div>
              ) : (
                <button onClick={() => setIsEditingRate(true)} className="flex items-center gap-2 group">
                  <span className="text-[10px] font-bold text-white/60">T.C. $1 = {formatCurrency(exchangeRate, Currency.ARS)}</span>
                  <RefreshCcw className="w-2.5 h-2.5 text-white/20 group-hover:text-brand-red transition-colors" />
                </button>
              )}
            </div>
          </div>
          <h2 className="text-4xl md:text-6xl font-display uppercase tracking-tighter leading-none">Capital & Margen</h2>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setFormType(FinancialType.EXPENSE); setIsFormOpen(true); }}
            className="btn-outline !py-3 !px-6 !text-[10px] flex items-center gap-2"
          >
            <TrendingDown className="w-4 h-4" /> Registrar Gasto
          </button>
          <button 
            onClick={() => { setFormType(FinancialType.INCOME); setIsFormOpen(true); }}
            className="btn-primary !py-3 !px-6 !text-[10px] flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" /> Registrar Ingreso
          </button>
        </div>
      </header>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
        <div className="bg-brand-navy-light p-8 border border-white/5 hover:border-brand-red/30 transition-all group">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-6 flex items-center gap-2">
            <DollarSign className="w-3 h-3 text-brand-red" /> Margen Neto (Mes Actual)
          </p>
          <div className="flex items-baseline gap-4">
            <h2 className="text-4xl font-display uppercase">{formatCurrency(stats.margin)}</h2>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${stats.margin >= 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
              {stats.margin >= 0 ? '+' : ''}{stats.marginPercent.toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="bg-brand-navy-light p-8 border border-white/5">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-6 flex items-center gap-2">
            <ArrowUpRight className="w-3 h-3 text-green-500" /> Ingresos Totales
          </p>
          <h2 className="text-4xl font-display uppercase">{formatCurrency(stats.income)}</h2>
        </div>
        <div className="bg-brand-navy-light p-8 border border-white/5">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-6 flex items-center gap-2">
            <ArrowDownRight className="w-3 h-3 text-brand-red" /> Egresos Totales
          </p>
          <h2 className="text-4xl font-display uppercase">{formatCurrency(stats.expenses)}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-1">
        <div className="xl:col-span-2 bg-brand-navy-light p-10 border border-white/5 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.3em]">Rentabilidad Mensual ({selectedYear})</h3>
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="bg-brand-navy border border-white/10 text-[10px] font-black uppercase tracking-widest px-3 py-1 outline-none focus:border-brand-red"
            >
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff1a1a" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff1a1a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} tickFormatter={value => `$${value/1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: '#001233', border: '1px solid #ffffff10', fontSize: '10px' }} />
                <Area type="monotone" dataKey="income" stroke="#ff1a1a" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expenses" stroke="#ffffff20" strokeWidth={1} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-brand-navy-light p-10 border border-white/5 space-y-10">
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-2">
              <TrendingUp className="w-3 h-3 text-brand-red" /> Meses Destacados
            </h3>
            <div className="space-y-4">
              {topMonths.map((m, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white/2 border border-white/5 group hover:border-brand-red/30 transition-colors">
                  <div>
                    <p className="text-[10px] font-black uppercase text-white/40">{m.month} {m.year}</p>
                    <p className="text-lg font-display">{formatCurrency(m.amount)}</p>
                  </div>
                  <div className={`w-8 h-8 rounded flex items-center justify-center text-[10px] font-black ${i === 0 ? 'bg-brand-red text-white' : 'bg-white/10 text-white/40'}`}>
                    0{i + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-6 border-t border-white/5">
            <button onClick={() => setIsClosingModalOpen(true)} className="btn-primary w-full !py-4 !text-[10px] uppercase font-black tracking-widest">
              Cerrar Mes Corriente
            </button>
          </div>
        </div>
      </div>

      <section className="bg-brand-navy-light p-10 border border-white/5 space-y-10">
        <h3 className="text-xs font-black uppercase tracking-[0.3em]">Heatmap de Facturación</h3>
        <div className="overflow-x-auto min-w-[800px]">
          <div className="grid grid-cols-[80px_repeat(12,1fr)] gap-2 mb-4">
            <div />
            {months.map(m => <div key={m} className="text-[9px] font-black uppercase text-white/20 text-center">{m}</div>)}
          </div>
          {heatmapData.map((row, ridx) => (
            <div key={ridx} className="grid grid-cols-[80px_repeat(12,1fr)] gap-2 items-center mb-2">
              <div className="text-[10px] font-bold text-white/40">{row.year}</div>
              {row.months.map((val, midx) => (
                <div key={midx} className={`h-8 rounded-sm ${getHeatmapColor(val, maxBilling)} transition-colors cursor-help group relative`}>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-[9px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 z-10">
                    {formatCurrency(val)}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xs font-black uppercase tracking-[0.3em]">Últimos Movimientos</h3>
        <div className="space-y-1">
          {records.slice(0, 10).map((r) => (
            <div key={r.id} className="bg-brand-navy-light p-5 border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className={`p-3 rounded ${r.type === FinancialType.INCOME ? 'bg-green-500/10 text-green-500' : 'bg-brand-red/10 text-brand-red'}`}>
                  {r.type === FinancialType.INCOME ? <Plus className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-black uppercase text-white/40">{r.category}</p>
                    {r.currency === Currency.ARS && (
                       <span className="text-[8px] font-mono text-white/20">TC: {r.exchangeRate}</span>
                    )}
                  </div>
                  <h4 className="text-sm font-display uppercase tracking-tight">{r.description}</h4>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-xl font-display ${r.type === FinancialType.INCOME ? 'text-green-500' : 'text-white'}`}>
                  {r.type === FinancialType.INCOME ? '+' : '-'}{formatCurrency(r.amount, r.currency)}
                </p>
                {r.currency === Currency.ARS && (
                  <p className="text-[10px] font-mono text-white/30 uppercase">({formatCurrency(r.amountUsd, Currency.USD)})</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Forms & Modals */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-navy/90 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-lg bg-brand-navy-light border border-white/10 p-10">
              <h3 className="text-2xl font-display uppercase mb-8">{formType === FinancialType.INCOME ? 'Registrar Ingreso' : 'Registrar Gasto'}</h3>
              <form onSubmit={handleAddRecord} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Descripción</label>
                  <input required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold uppercase transition-colors focus:border-brand-red outline-none" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Monto</label>
                    <div className="flex gap-1">
                      <select 
                        value={formData.currency}
                        onChange={e => setFormData({...formData, currency: e.target.value as Currency})}
                        className="bg-brand-navy border border-white/5 p-4 text-xs font-bold outline-none"
                      >
                        <option value={Currency.USD}>USD</option>
                        <option value={Currency.ARS}>ARS</option>
                      </select>
                      <input required type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="flex-1 bg-brand-navy border border-white/5 p-4 text-xs font-bold outline-none" />
                    </div>
                    {formData.currency === Currency.ARS && formData.amount && (
                      <p className="text-[9px] font-mono text-white/40 mt-1 uppercase">Conversión Estimada: {formatCurrency(parseFloat(formData.amount) / exchangeRate, Currency.USD)}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Categoría</label>
                    <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as FinancialCategory})} className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold outline-none uppercase">
                      {formType === FinancialType.INCOME ? (
                        <>
                          <option value={FinancialCategory.COMMISSION}>Honorarios / Comisión</option>
                          <option value={FinancialCategory.OTHER}>Otros Ingresos</option>
                        </>
                      ) : (
                        Object.values(FinancialCategory).filter(c => c !== FinancialCategory.COMMISSION).map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)
                      )}
                    </select>
                  </div>
                </div>

                {formType === FinancialType.INCOME && formData.category === FinancialCategory.COMMISSION && (
                  <div className="space-y-4 p-4 bg-white/2 border border-white/5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Sugerencia Honorarios (Propiedad USD)</label>
                    <input 
                      type="number" 
                      placeholder="Valor Propiedad" 
                      value={formData.closingValue}
                      onChange={e => setFormData({...formData, closingValue: e.target.value})}
                      className="w-full bg-brand-navy border border-white/5 p-3 text-[10px] font-bold outline-none" 
                    />
                    {formData.closingValue && (
                       <div className="flex gap-1">
                        {[0.03, 0.04, 0.06].map(pct => (
                          <button 
                            key={pct}
                            type="button" 
                            onClick={() => {
                              const calculated = parseFloat(formData.closingValue) * pct;
                              setFormData({
                                ...formData, 
                                amount: calculated.toString(),
                                currency: Currency.USD
                              });
                            }}
                            className="flex-1 py-2 bg-brand-red/10 text-[8px] font-black text-brand-red border border-brand-red/20 transition-colors hover:bg-brand-red hover:text-white"
                          >
                            {(pct*100)}%
                          </button>
                        ))}
                       </div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Fecha</label>
                  <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-brand-navy border border-white/5 p-4 text-xs font-bold outline-none" />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="btn-outline flex-1">Cancelar</button>
                  <button type="submit" className="btn-primary flex-1">Guardar</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isClosingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-navy/90 backdrop-blur-sm" onClick={() => setIsClosingModalOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md bg-brand-navy-light border border-white/10 p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-brand-red/10 flex items-center justify-center mx-auto mb-6">
                <Lock className="w-8 h-8 text-brand-red" />
              </div>
              <h3 className="text-2xl font-display uppercase mb-4">Confirmar Cierre</h3>
              <p className="text-[10px] text-white/40 uppercase font-black tracking-widest leading-relaxed mb-8">
                Al confirmar, se bloquearán los registros de {months[currentMonth-1]} para auditoría.
              </p>
              <div className="flex gap-4">
                <button onClick={() => setIsClosingModalOpen(false)} className="btn-outline flex-1">Volver</button>
                <button onClick={handleCloseMonth} className="btn-primary flex-1">Cerrar Mes</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Finances;
