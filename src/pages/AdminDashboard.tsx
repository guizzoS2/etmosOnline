import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../contexts/AdminContext';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiLogOut } from 'react-icons/fi';

export default function AdminDashboard() {
  const { admin, whitelist, logout, addToWhitelist, removeFromWhitelist, toggleWhitelistEntry } = useAdmin();
  const navigate = useNavigate();
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/admin/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleAddToWhitelist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;

    try {
      setLoading(true);
      setError('');
      await addToWhitelist(newEmail.trim());
      setNewEmail('');
    } catch (err) {
      setError('Erro ao adicionar email à whitelist');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWhitelist = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este email da whitelist?')) return;

    try {
      setLoading(true);
      setError('');
      await removeFromWhitelist(id);
    } catch (err) {
      setError('Erro ao remover email da whitelist');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleWhitelistEntry = async (id: string, currentStatus: boolean) => {
    try {
      setLoading(true);
      setError('');
      await toggleWhitelistEntry(id, !currentStatus);
    } catch (err) {
      setError('Erro ao alterar status do email');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white">
      {/* Header */}
      <header className="bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-cinzel font-bold text-etmos-gold">
            Admin Dashboard
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition"
          >
            <FiLogOut size={20} />
            Sair
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Whitelist Section */}
        <section className="mb-8">
          <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
            <h2 className="text-xl font-bold text-etmos-gold mb-6 font-cinzel">
              Gerenciar Whitelist
            </h2>

            {/* Add New Email Form */}
            <form onSubmit={handleAddToWhitelist} className="mb-6">
              <div className="flex gap-4">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Adicionar email à whitelist"
                  className="flex-1 input-primary"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !newEmail.trim()}
                  className="btn-primary flex items-center gap-2 whitespace-nowrap"
                >
                  <FiPlus size={20} />
                  Adicionar
                </button>
              </div>
            </form>

            {error && (
              <div className="mb-6 bg-red-500/90 text-white p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            {/* Whitelist Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-etmos-gold/20">
                    <th className="pb-3 text-etmos-gold font-semibold">Email</th>
                    <th className="pb-3 text-etmos-gold font-semibold">Status</th>
                    <th className="pb-3 text-etmos-gold font-semibold">Data de Adição</th>
                    <th className="pb-3 text-etmos-gold font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-etmos-gold/10">
                  {whitelist.map((entry) => (
                    <tr key={entry.id} className="hover:bg-etmos-gold/5">
                      <td className="py-3">{entry.email}</td>
                      <td className="py-3">
                        <button
                          onClick={() => handleToggleWhitelistEntry(entry.id, entry.isActive)}
                          className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                            entry.isActive
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                          disabled={loading}
                        >
                          {entry.isActive ? (
                            <>
                              <FiToggleRight size={16} />
                              Ativo
                            </>
                          ) : (
                            <>
                              <FiToggleLeft size={16} />
                              Inativo
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3">
                        {new Date(entry.addedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => handleRemoveFromWhitelist(entry.id)}
                          className="p-2 text-red-400 hover:text-red-300 transition"
                          disabled={loading}
                          title="Remover da whitelist"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
} 