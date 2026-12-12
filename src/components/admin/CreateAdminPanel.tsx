import { useState, type FormEvent } from 'react';
import { createAdminAccount } from '../../services/firestore/adminService';
import { AdminActionButton } from './ui';

const inputClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-4 py-2.5 text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';

export default function CreateAdminPanel() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !password || !confirm) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      await createAdminAccount(email, password);
      setSuccess(`Administrador ${email.trim().toLowerCase()} criado com sucesso.`);
      setEmail('');
      setPassword('');
      setConfirm('');
    } catch (err: unknown) {
      console.error(err);
      const code = (err as { code?: string }).code;
      if (code === 'auth/email-already-in-use') {
        setError('Este email já está em uso.');
      } else if (code === 'auth/invalid-email') {
        setError('Email inválido.');
      } else if (code === 'auth/weak-password') {
        setError('Senha fraca. Use pelo menos 6 caracteres.');
      } else {
        setError('Erro ao criar administrador. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-xl rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-xl">
      <h2 className="playfair-display text-2xl font-bold text-gold">Criar Novo Admin</h2>
      <p className="inter mt-2 text-sm text-gray-300">
        Cadastro isolado via Firebase Auth + coleção <code className="text-soft-white">admins</code>.
        A sessão atual do admin logado é preservada.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="inter mb-2 block text-sm font-semibold text-lilac">Email *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            disabled={loading}
          />
        </div>
        <div>
          <label className="inter mb-2 block text-sm font-semibold text-lilac">Senha *</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            disabled={loading}
            autoComplete="new-password"
          />
        </div>
        <div>
          <label className="inter mb-2 block text-sm font-semibold text-lilac">
            Confirmar senha *
          </label>
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
            disabled={loading}
            autoComplete="new-password"
          />
        </div>

        {success ? (
          <p className="inter rounded-lg border border-gold/30 bg-[#1A1625] px-3 py-2 text-sm text-gold">
            {success}
          </p>
        ) : null}
        {error ? (
          <p className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        <AdminActionButton
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full py-3"
        >
          {loading ? 'Criando...' : 'Criar Administrador'}
        </AdminActionButton>
      </form>
    </section>
  );
}
