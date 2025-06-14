import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

export default function NewLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn, user } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if ((user as any).isAdmin) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await signIn(email, password);
      
      // The useEffect will handle the redirect based on user type
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes('não está autorizado')) {
        setError(err.message);
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Email ou senha incorretos.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Email inválido.');
      } else if (err.code === 'auth/user-disabled') {
        setError('Esta conta foi desabilitada.');
      } else {
        setError('Falha ao fazer login. Verifique suas credenciais.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gold playfair-display mb-2">
            Etmos Online
          </h1>
          <p className="text-gray-400">
            Entre em sua conta para continuar sua jornada
          </p>
        </div>

        <div className="bg-[#1A1625] rounded-xl p-8 shadow-xl border border-gold/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/20 border border-red-500/40 text-red-300 p-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gold mb-2">
                Email
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  id="email"
                  type="email"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-lg bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold/50 transition-colors"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gold mb-2">
                Senha
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="w-full pl-11 pr-12 py-3 rounded-lg bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold/50 transition-colors"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gold transition-colors"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-6 rounded-lg font-semibold text-center transition-all ${
                loading 
                  ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                  : 'bg-[#8A63D2] text-white hover:bg-[#7B58BC] active:scale-95'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-gray-300"></div>
                  Entrando...
                </div>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          <div className="mt-6 space-y-4 text-center">
            <Link
              to="/new-register"
              className="block text-gold hover:text-gold/80 text-sm font-medium transition-colors"
            >
              Não tem uma conta? <span className="underline">Registre-se</span>
            </Link>
            
            <Link 
              to="/new-forgot-password" 
              className="block text-gray-400 hover:text-gold text-sm transition-colors"
            >
              Esqueci minha senha
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-gray-500">
        <p>
          Etmos é um produto da editora Balde Galáctico e seus respectivos criadores. Todos os direitos reservados.<br />
          EtmosOnline is unofficial Fan Content. &copy; {new Date().getFullYear()}
        </p>
        </div>
      </div>
    </div>
  );
} 