import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, getDocs, query, where, updateDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiLogOut, FiUsers, FiMap, FiUser, FiSave, FiEdit } from 'react-icons/fi';

interface UserStats {
  id: string;
  email: string;
  displayName: string;
  characterCount: number;
  campaignCount: number;
  characterLimit: number;
  campaignLimit: number;
}

interface WhitelistEntry {
  id: string;
  email: string;
  addedBy: string;
  addedAt: Date;
  isActive: boolean;
}

interface SystemLimits {
  defaultCharacterLimit: number;
  defaultCampaignLimit: number;
}

const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={`bg-[#1A1625] rounded-lg p-6 border border-white/10 ${className}`}>
    <h3 className="text-xl font-bold text-gold playfair-display mb-6">{title}</h3>
    {children}
  </div>
);

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: number; description: string }> = ({ icon, title, value, description }) => (
  <div className="bg-[#1A1625] rounded-lg p-6 border border-white/10 hover:border-gold/30 transition-colors">
    <div className="flex items-center gap-4 mb-4">
      <div className="p-3 bg-gold/20 rounded-lg text-gold">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gold playfair-display">{title}</h3>
    </div>
    <p className="text-3xl font-bold text-white mb-2">{value}</p>
    <p className="text-sm text-gray-400">{description}</p>
  </div>
);

export default function NewAdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [whitelist, setWhitelist] = useState<WhitelistEntry[]>([]);
  const [userStats, setUserStats] = useState<UserStats[]>([]);
  const [systemLimits, setSystemLimits] = useState<SystemLimits>({
    defaultCharacterLimit: 5,
    defaultCampaignLimit: 3
  });
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newCharacterLimit, setNewCharacterLimit] = useState(5);
  const [newCampaignLimit, setNewCampaignLimit] = useState(3);

  // Check if user is admin and redirect if not
  useEffect(() => {
    if (!user || !(user as any).isAdmin) {
      navigate('/new-login');
      return;
    }
  }, [user, navigate]);

  // Load data on mount
  useEffect(() => {
    if (user && (user as any).isAdmin) {
      loadWhitelist();
      loadUserStats();
      loadSystemLimits();
    }
  }, [user]);

  const loadWhitelist = async () => {
    try {
      const whitelistQuery = query(collection(db, 'whitelist'));
      const snapshot = await getDocs(whitelistQuery);
      const entries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        addedAt: doc.data().addedAt?.toDate() || new Date()
      } as WhitelistEntry));
      setWhitelist(entries);
    } catch (error) {
      console.error('Error loading whitelist:', error);
    }
  };

  const loadUserStats = async () => {
    try {
      // Optimized to fetch all data in parallel to improve performance
      const [usersSnapshot, charactersSnapshot, campaignsSnapshot, userLimitsSnapshot] = await Promise.all([
        getDocs(query(collection(db, 'users'), where('email', '!=', 'admin@etmos.com'))),
        getDocs(collection(db, 'characters')),
        getDocs(collection(db, 'campaigns')),
        getDocs(collection(db, 'userLimits'))
      ]);

      const characterCounts = new Map<string, number>();
      charactersSnapshot.forEach(doc => {
        const userId = doc.data().userId;
        if (userId) {
          characterCounts.set(userId, (characterCounts.get(userId) || 0) + 1);
        }
      });

      const campaignCounts = new Map<string, number>();
      campaignsSnapshot.forEach(doc => {
        const gmId = doc.data().gmId;
        if (gmId) {
          campaignCounts.set(gmId, (campaignCounts.get(gmId) || 0) + 1);
        }
      });

      const userLimitsMap = new Map<string, { characterLimit: number; campaignLimit: number }>();
      userLimitsSnapshot.forEach(doc => {
        userLimitsMap.set(doc.id, doc.data() as { characterLimit: number; campaignLimit: number });
      });

      const stats: UserStats[] = usersSnapshot.docs.map(userDoc => {
        const userId = userDoc.id;
        const userData = userDoc.data();
        const limits = userLimitsMap.get(userId) || {
          characterLimit: systemLimits.defaultCharacterLimit,
          campaignLimit: systemLimits.defaultCampaignLimit
        };

        return {
          id: userId,
          email: userData.email,
          displayName: userData.displayName || 'Usuário',
          characterCount: characterCounts.get(userId) || 0,
          campaignCount: campaignCounts.get(userId) || 0,
          characterLimit: limits.characterLimit,
          campaignLimit: limits.campaignLimit
        };
      });

      setUserStats(stats);
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const loadSystemLimits = async () => {
    try {
      const limitsDoc = await getDoc(doc(db, 'systemConfig', 'limits'));
      if (limitsDoc.exists()) {
        setSystemLimits(limitsDoc.data() as SystemLimits);
      }
    } catch (error) {
      console.error('Error loading system limits:', error);
    }
  };

  const handleLogout = async () => {
    if (confirm('Tem certeza que deseja sair do painel administrativo?')) {
      try {
        await logout();
        navigate('/new-login');
      } catch (error) {
        console.error('Error logging out:', error);
      }
    }
  };

  const addToWhitelist = async (email: string) => {
    try {
      const newEntry = {
        email: email.toLowerCase(),
        addedBy: user?.id || '',
        addedAt: new Date(),
        isActive: true
      };

      const docRef = doc(collection(db, 'whitelist'));
      await setDoc(docRef, newEntry);
      
      setWhitelist(prev => [...prev, { id: docRef.id, ...newEntry }]);
    } catch (error) {
      console.error('Error adding to whitelist:', error);
      throw error;
    }
  };

  const removeFromWhitelist = async (id: string) => {
    try {
      await updateDoc(doc(db, 'whitelist', id), { isActive: false });
      setWhitelist(prev => prev.filter(entry => entry.id !== id));
    } catch (error) {
      console.error('Error removing from whitelist:', error);
      throw error;
    }
  };

  const toggleWhitelistEntry = async (id: string, isActive: boolean) => {
    try {
      await updateDoc(doc(db, 'whitelist', id), { isActive });
      setWhitelist(prev => prev.map(entry => 
        entry.id === id ? { ...entry, isActive } : entry
      ));
    } catch (error) {
      console.error('Error toggling whitelist entry:', error);
      throw error;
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
      await removeFromWhitelist(id);
    } catch (err) {
      setError('Erro ao remover email da whitelist');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleWhitelistEntry = async (id: string, currentStatus: boolean) => {
    try {
      setLoading(true);
      await toggleWhitelistEntry(id, !currentStatus);
    } catch (err) {
      setError('Erro ao alterar status do email');
    } finally {
      setLoading(false);
    }
  };

  const updateUserLimits = async (userId: string, characterLimit: number, campaignLimit: number) => {
    try {
      await setDoc(doc(db, 'userLimits', userId), {
        characterLimit,
        campaignLimit,
        updatedAt: new Date(),
        updatedBy: user?.id
      });

      setUserStats(prev => prev.map(stat => 
        stat.id === userId 
          ? { ...stat, characterLimit, campaignLimit }
          : stat
      ));
      setSelectedUserId(null);
    } catch (error) {
      console.error('Error updating user limits:', error);
      throw error;
    }
  };

  const updateSystemLimits = async () => {
    try {
      await setDoc(doc(db, 'systemConfig', 'limits'), {
        ...systemLimits,
        updatedAt: new Date(),
        updatedBy: user?.id
      });
    } catch (error) {
      console.error('Error updating system limits:', error);
      throw error;
    }
  };

  const handleUpdateUserLimits = async () => {
    if (!selectedUserId) return;

    try {
      setLoading(true);
      await updateUserLimits(selectedUserId, newCharacterLimit, newCampaignLimit);
    } catch (err) {
      setError('Erro ao atualizar limites do usuário');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !(user as any).isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      {/* Admin-only Navigation */}
      <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
          {/* Logo */}
          <div className="flex-shrink-0">
            <h1 className="text-xl font-bold text-gold playfair-display">Etmos RPG</h1>
          </div>

          {/* Center Title */}
          <div className="flex-1 text-center">
            <h2 className="text-lg font-semibold text-white">Painel Administrativo</h2>
          </div>

          {/* Logout Button */}
          <div className="flex items-center">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-600/20 text-red-400 hover:bg-red-600/30 transition-colors text-sm font-medium"
            >
              <FiLogOut size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="content-safe pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gold playfair-display mb-2">Dashboard Administrativo</h1>
            <p className="text-gray-400">Gerencie usuários, limites e configurações do sistema</p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 bg-red-600/20 border border-red-600/50 text-red-400 p-4 rounded-lg">
              {error}
            </div>
          )}

          {/* Overview Statistics */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gold playfair-display mb-6">Visão Geral</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                icon={<FiUsers size={24} />}
                title="Usuários Ativos"
                value={userStats.length}
                description="Total de usuários registrados"
              />
              <StatCard
                icon={<FiUser size={24} />}
                title="Personagens"
                value={userStats.reduce((sum, stat) => sum + stat.characterCount, 0)}
                description="Total de personagens criados"
              />
              <StatCard
                icon={<FiMap size={24} />}
                title="Campanhas"
                value={userStats.reduce((sum, stat) => sum + stat.campaignCount, 0)}
                description="Total de campanhas ativas"
              />
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* System Configuration */}
            <SectionCard title="Configurações do Sistema">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Limite Padrão de Personagens
                  </label>
                  <input
                    type="number"
                    value={systemLimits.defaultCharacterLimit}
                    onChange={(e) => setSystemLimits(prev => ({
                      ...prev,
                      defaultCharacterLimit: parseInt(e.target.value) || 0
                    }))}
                    className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50"
                    min="0"
                    max="20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Limite Padrão de Campanhas
                  </label>
                  <input
                    type="number"
                    value={systemLimits.defaultCampaignLimit}
                    onChange={(e) => setSystemLimits(prev => ({
                      ...prev,
                      defaultCampaignLimit: parseInt(e.target.value) || 0
                    }))}
                    className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50"
                    min="0"
                    max="10"
                  />
                </div>

                <button
                  onClick={updateSystemLimits}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] transition-colors"
                >
                  <FiSave size={16} />
                  Salvar Configurações
                </button>
              </div>
            </SectionCard>

            {/* Whitelist Management */}
            <SectionCard title="Gerenciar Whitelist">
              <form onSubmit={handleAddToWhitelist} className="mb-6">
                <div className="flex gap-3">
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Email para adicionar"
                    className="flex-1 px-4 py-2 rounded-md bg-[#231F32] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={loading || !newEmail.trim()}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-gold text-[#0D0B14] font-semibold hover:bg-gold/90 transition-colors disabled:opacity-50"
                  >
                    <FiPlus size={16} />
                    Adicionar
                  </button>
                </div>
              </form>

              <div className="space-y-3 max-h-64 overflow-y-auto">
                {whitelist.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-[#231F32] rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{entry.email}</p>
                      <p className="text-xs text-gray-400">
                        Adicionado em {new Date(entry.addedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleWhitelistEntry(entry.id, entry.isActive)}
                        className={`p-2 rounded-md transition-colors ${
                          entry.isActive
                            ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                            : 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                        }`}
                        disabled={loading}
                        title={entry.isActive ? 'Desativar' : 'Ativar'}
                      >
                        {entry.isActive ? <FiToggleRight size={16} /> : <FiToggleLeft size={16} />}
                      </button>
                      <button
                        onClick={() => handleRemoveFromWhitelist(entry.id)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/20 rounded-md transition-colors"
                        disabled={loading}
                        title="Remover"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                {whitelist.length === 0 && (
                  <p className="text-gray-400 text-center py-4">Nenhum email na whitelist</p>
                )}
              </div>
            </SectionCard>
          </div>

          {/* User Management */}
          <section className="mt-8">
            <SectionCard title="Gerenciar Usuários e Limites">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-3 text-gray-300 font-semibold">Usuário</th>
                      <th className="text-left py-3 text-gray-300 font-semibold">Personagens</th>
                      <th className="text-left py-3 text-gray-300 font-semibold">Campanhas</th>
                      <th className="text-left py-3 text-gray-300 font-semibold">Limites</th>
                      <th className="text-left py-3 text-gray-300 font-semibold">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userStats.map((stat) => (
                      <tr key={stat.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-4">
                          <div>
                            <div className="font-medium text-white">{stat.displayName}</div>
                            <div className="text-sm text-gray-400">{stat.email}</div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className={`font-medium ${
                            stat.characterCount >= stat.characterLimit ? 'text-red-400' : 'text-green-400'
                          }`}>
                            {stat.characterCount}/{stat.characterLimit}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className={`font-medium ${
                            stat.campaignCount >= stat.campaignLimit ? 'text-red-400' : 'text-green-400'
                          }`}>
                            {stat.campaignCount}/{stat.campaignLimit}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="text-sm text-gray-300">
                            Char: {stat.characterLimit} | Camp: {stat.campaignLimit}
                          </div>
                        </td>
                        <td className="py-4">
                          <button
                            onClick={() => {
                              setSelectedUserId(stat.id);
                              setNewCharacterLimit(stat.characterLimit);
                              setNewCampaignLimit(stat.campaignLimit);
                            }}
                            className="flex items-center gap-2 px-3 py-2 text-sm rounded-md bg-[#8A63D2] text-white hover:bg-[#7B58BC] transition-colors"
                          >
                            <FiEdit size={14} />
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {userStats.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    Nenhum usuário encontrado
                  </div>
                )}
              </div>
            </SectionCard>
          </section>
        </div>
      </main>

      {/* Edit User Limits Modal */}
      {selectedUserId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1625] rounded-lg p-6 w-full max-w-md border border-white/10">
            <h3 className="text-xl font-bold text-gold playfair-display mb-6">
              Editar Limites do Usuário
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Limite de Personagens
                </label>
                <input
                  type="number"
                  value={newCharacterLimit}
                  onChange={(e) => setNewCharacterLimit(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50"
                  min="0"
                  max="20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Limite de Campanhas
                </label>
                <input
                  type="number"
                  value={newCampaignLimit}
                  onChange={(e) => setNewCampaignLimit(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-gold/50"
                  min="0"
                  max="10"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedUserId(null)}
                className="px-4 py-2 rounded-md bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleUpdateUserLimits}
                disabled={loading}
                className="px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] transition-colors disabled:opacity-50"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 