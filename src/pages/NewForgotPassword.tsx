import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft } from 'react-icons/fi';

export default function NewForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      await resetPassword(email);
      setMessage('Email de recuperação enviado! Verifique sua caixa de entrada.');
    } catch {
      setError('Erro ao enviar email. Verifique o endereço.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gold playfair-display mb-2">
            Recuperar Senha
          </h1>
          <p className="text-gray-400">
            Informe seu email para receber um link de recuperação
          </p>
        </div>

        <div className="bg-[#1A1625] rounded-xl p-8 shadow-xl border border-gold/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            {message && (
              <div className="bg-green-500/20 border border-green-500/40 text-green-300 p-3 rounded-lg text-sm text-center">
                {message}
              </div>
            )}
            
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
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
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
                  Enviando...
                </div>
              ) : (
                'Enviar Email de Recuperação'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/new-login"
              className="inline-flex items-center gap-2 text-gold hover:text-gold/80 text-sm font-medium transition-colors"
            >
              <FiArrowLeft size={16} />
              Voltar para login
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