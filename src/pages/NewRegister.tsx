import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, {
  authInputClass,
  authInputClassWithToggle,
  authLabelClass,
  authLinkClass,
  authPrimaryBtnClass,
} from '../components/auth/AuthLayout';

export default function NewRegister() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    try {
      setLoading(true);
      await signUp(email, password, email.split('@')[0]);
      navigate('/dashboard');
    } catch (err: unknown) {
      console.error('Registration error:', err);
      const errorObj = err as { message?: string; code?: string };
      if (errorObj.message?.includes('não está autorizado')) {
        setError(errorObj.message);
      } else if (errorObj.code === 'auth/email-already-in-use') {
        setError('Este email já está em uso');
      } else if (errorObj.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres');
      } else if (errorObj.code === 'auth/invalid-email') {
        setError('Email inválido');
      } else {
        setError('Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Criar Conta" subtitle="Junte-se a Etmos e comece sua aventura">
      <form onSubmit={handleSubmit} className="space-y-5">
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
              autoComplete="new-password"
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
          <p className="inter mt-1 text-xs text-gray-500">Mínimo de 6 caracteres</p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={authLabelClass}>
            Confirmar Senha
          </label>
          <div className="relative">
            <FiLock
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac"
              size={18}
            />
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              className={authInputClassWithToggle}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-lilac transition-colors hover:text-gold"
              aria-label={
                showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'
              }
            >
              {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className={authPrimaryBtnClass}>
          {loading ? 'Criando conta...' : 'Criar Conta'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link to="/login" className={authLinkClass}>
          Já tem uma conta? <span className="underline">Entrar</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
