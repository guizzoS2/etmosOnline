import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAdmin } from '../contexts/AdminContext';

export default function Register() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const { isEmailWhitelisted } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    try {
      setLoading(true);

      // Check if email is whitelisted
      const isWhitelisted = await isEmailWhitelisted(email);
      if (!isWhitelisted) {
        setError('Este email não está autorizado para criar uma conta. Entre em contato com o administrador.');
        return;
      }

      await signUp(email, password, email.split('@')[0]);
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Registration error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Este email já está em uso');
      } else if (err.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres');
      } else if (err.code === 'auth/invalid-email') {
        setError('Email inválido');
      } else {
        setError('Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-etmos-purple/80 rounded-xl p-8 border border-etmos-gold/40 shadow-lg">
          <h1 className="text-3xl font-cinzel font-bold text-etmos-gold text-center mb-8">
            Criar Conta
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-etmos-gold mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-primary w-full"
                placeholder="seu@email.com"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-etmos-gold mb-2">
                Senha
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input-primary w-full"
                placeholder="••••••"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-etmos-gold mb-2">
                Confirmar Senha
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="input-primary w-full"
                placeholder="••••••"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-red-500/90 text-white p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-300">
            Já tem uma conta?{' '}
            <Link to="/login" className="text-etmos-gold hover:text-etmos-gold/80 transition">
              Fazer login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 