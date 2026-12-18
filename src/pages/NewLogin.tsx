import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLock, FiUser } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, {
  authInputClass,
  authInputClassWithToggle,
  authLabelClass,
  authLinkClass,
  authPrimaryBtnClass,
} from '../components/auth/AuthLayout';
import { getHomePath } from '../lib/authRedirect';

export default function NewLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn, user, sessionEndedReason } = useAuth();

  useEffect(() => {
    if (user) {
      navigate(getHomePath(user));
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await signIn(email, password);
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { message?: string; code?: string };
      if (errorObj.message?.includes('não está autorizado')) {
        setError(errorObj.message);
      } else if (
        errorObj.code === 'auth/user-not-found' ||
        errorObj.code === 'auth/wrong-password'
      ) {
        setError('Email ou senha incorretos.');
      } else if (errorObj.code === 'auth/invalid-email') {
        setError('Email inválido.');
      } else if (errorObj.code === 'auth/user-disabled') {
        setError('Esta conta foi desabilitada.');
      } else {
        setError('Falha ao fazer login. Verifique suas credenciais.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Entrar" subtitle="Continue sua jornada em Etmos">
      <form onSubmit={handleSubmit} className="space-y-5">
        {sessionEndedReason && !error ? (
          <p
            role="status"
            className="inter rounded-lg border border-lilac/30 bg-[#0D0B14] p-3 text-center text-sm text-gray-300"
          >
            {sessionEndedReason} Entre de novo para continuar.
          </p>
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
            <FiUser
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

        <div>
          <label htmlFor="password" className={authLabelClass}>
            Senha
          </label>
          <div className="relative">
            <FiLock
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac"
              size={18}
            />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              className={authInputClassWithToggle}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-lilac transition-colors hover:text-gold"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className={authPrimaryBtnClass}>
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <div className="mt-6 space-y-3 text-center">
        <Link to="/register" className={`block ${authLinkClass}`}>
          Não tem uma conta? <span className="underline">Criar Conta</span>
        </Link>
        <Link to="/forgot-password" className={`block ${authLinkClass}`}>
          Esqueceu a senha?
        </Link>
      </div>
    </AuthLayout>
  );
}
