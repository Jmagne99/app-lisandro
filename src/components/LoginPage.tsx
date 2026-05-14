import React, { useState } from 'react';
import { 
  LogIn, 
  ShieldCheck, 
  Zap, 
  Globe, 
  ArrowRight,
  UserCheck
} from 'lucide-react';
import { motion } from 'motion/react';
import { googleSignIn, adminLogin } from '../services/authService';

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await googleSignIn();
    } catch (err: any) {
      setError('Error al iniciar sesión. Por favor, intenta de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await adminLogin(adminUser, adminPass);
    } catch (err: any) {
      setError('Credenciales de administrador incorrectas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-red/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-blue/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        {/* Logo Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-red rounded-[2rem] shadow-2xl shadow-brand-red/20 mb-6 group cursor-default">
            <LogIn className="text-white w-10 h-10 group-hover:scale-110 transition-transform" />
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white mb-2 italic">
            Dimasi Korbs
          </h1>
          <p className="text-white/40 text-xs font-black uppercase tracking-[0.3em]">Real Estate OS</p>
        </div>

        {/* Login Card */}
        <div className="bg-brand-navy/40 border border-white/5 p-10 rounded-[40px] backdrop-blur-xl shadow-2xl">
          <div className="mb-8">
            <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-2">Acceso de Agente</h2>
            <p className="text-white/40 text-sm font-medium">Ingresa para acceder al panel de operaciones.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-brand-red/10 border border-brand-red/20 p-4 rounded-2xl mb-6 flex items-start gap-3"
            >
              <div className="w-5 h-5 rounded-full bg-brand-red flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-[10px] font-black">!</span>
              </div>
              <p className="text-brand-red text-xs font-bold leading-tight">{error}</p>
            </motion.div>
          )}

          {!showAdminLogin ? (
            <div className="space-y-4">
              <button 
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-white text-[#001533] py-5 px-6 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-red hover:text-white transition-all shadow-xl hover:shadow-brand-red/20 flex items-center justify-center gap-4 group disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-brand-black border-t-transparent rounded-full animate-spin" />
                ) : (
                    <>
                    <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                    <span>Iniciar con Google</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              
              <button 
                onClick={() => setShowAdminLogin(true)}
                className="w-full bg-white/5 text-white/60 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
              >
                Acceso con Usuario (Admin)
              </button>
            </div>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-white/40 uppercase mb-2 ml-4">Usuario</label>
                <input 
                  type="text" 
                  value={adminUser}
                  onChange={(e) => setAdminUser(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:outline-none focus:border-brand-red/50 transition-colors"
                  placeholder="admin"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-white/40 uppercase mb-2 ml-4">Contraseña</label>
                <input 
                  type="password" 
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-medium focus:outline-none focus:border-brand-red/50 transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-brand-red text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-brand-red/80 transition-all shadow-xl shadow-brand-red/20 disabled:opacity-50"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
              <button 
                type="button"
                onClick={() => setShowAdminLogin(false)}
                className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors"
              >
                Volver a Google
              </button>
            </form>
          )}

          <div className="mt-10 grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white/40">
                <ShieldCheck size={20} />
              </div>
              <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Secure</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white/40">
                <Zap size={20} />
              </div>
              <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Fast</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white/40">
                <Globe size={20} />
              </div>
              <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Sync</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 flex flex-col items-center gap-4">
          <p className="text-[10px] text-white/40 font-medium tracking-widest uppercase">© 2026 Dimasi Korbs Real Estate. v2.4.0-build</p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
