import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiMail } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, {
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryBtnClass,
} from '../components/auth/AuthLayout';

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
    <AuthLayout
      title="Recuperar Senha"
      subtitle="Informe seu email para receber o link de recuperação"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {message ? (
          <div className="inter rounded-lg border border-gold/30 bg-[#0D0B14] p-3 text-center text-sm text-soft-white">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="inter rounded-lg border border-red-500/40 bg-[#0D0B14] p-3 text-center text-sm text-red-300">
            {error}
          </div>
        ) : null}

        <div>
          <label htmlFor="email" className={authLabelClass}>
            Email
          </label>
          <div className="relative">
            <FiMail
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac"
              size={18}
            />
            <input
              id="email"
              type="email"
              required
              className={authInputClass}
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoComplete="email"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className={authPrimaryBtnClass}>
          {loading ? 'Enviando...' : 'Enviar Email de Recuperação'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link to="/login" className={`inline-flex items-center gap-2 ${authLinkClass}`}>
          <FiArrowLeft size={16} />
          Voltar para login
        </Link>
      </div>
    </AuthLayout>
  );
}
