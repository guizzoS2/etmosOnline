import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiUser, FiMail, FiLock, FiCamera, FiSave, FiLogOut, FiChevronLeft } from 'react-icons/fi';
import { AvatarSelectionModal } from '../components/AvatarSelectionModal';
import { migrateAvatarPath } from '../utils/avatarUtils';

const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={`bg-[#1A1625] rounded-lg p-6 border border-white/10 ${className}`}>
    <h3 className="text-xl font-bold text-gold playfair-display mb-6">{title}</h3>
    <div className="space-y-4">{children}</div>
  </div>
);

const InputField: React.FC<{ label: string; type: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; icon: React.ReactNode; placeholder?: string; disabled?: boolean; }> = ({ label, type, value, onChange, icon, placeholder, disabled }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
      {icon}
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#8A63D2] disabled:bg-black/20 disabled:cursor-not-allowed"
    />
  </div>
);

export default function NewProfile() {
  const { user, updatePassword, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const [nickname, setNickname] = useState(user?.displayName || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const handleAvatarSelect = async (avatarUrl: string) => {
    setLoading(true);
    try {
      await updateProfile({ photoURL: avatarUrl });
      setMessage('Avatar atualizado com sucesso!');
    } catch (err: any) {
      setError(`Falha ao atualizar avatar: ${err.message}`);
    } finally {
      setLoading(false);
      setIsAvatarModalOpen(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname === user?.displayName) return;

    setLoading(true);
    setError('');
    setMessage('');
    try {
      await updateProfile({ displayName: nickname });
      setMessage('Apelido atualizado com sucesso!');
    } catch (err: any) {
      setError(`Falha ao atualizar perfil: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (newPassword.length < 6) {
      setError('A nova senha precisa ter no mínimo 6 caracteres.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await updatePassword(newPassword);
      setMessage('Senha alterada com sucesso!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any)      {
      setError(`Falha ao alterar senha. ${err.code === 'auth/requires-recent-login' ? 'Por segurança, faça o login novamente antes de alterar a senha.' : err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-white p-2 rounded-full hover:bg-white/10 transition-colors" title="Voltar ao Dashboard">
              <FiChevronLeft size={20} />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Meu Perfil</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={handleLogout} className="flex items-center gap-2 text-sm px-3 py-2 rounded-md bg-red-600/20 text-red-300 font-bold hover:bg-red-600/40 transition">
              <FiLogOut />
              Sair
           </button>
          </div>
        </div>
      </nav>
      
      <main className="content-safe pb-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-10 text-center">
            <div className="relative inline-block mb-4">
              {migrateAvatarPath(user?.photoURL) ? (
                <img 
                  src={migrateAvatarPath(user?.photoURL)} 
                  alt="Avatar"
                  className="w-24 h-24 rounded-full border-4 border-gold object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-gold bg-[#8A63D2] flex items-center justify-center">
                  <FiUser className="text-white" size={40} />
                </div>
              )}
              <button
                onClick={() => setIsAvatarModalOpen(true)}
                className="absolute -bottom-1 -right-1 p-2 bg-[#8A63D2] rounded-full text-white hover:bg-[#7B58BC] transition-transform duration-200 hover:scale-110"
                title="Alterar Avatar"
              >
                <FiCamera />
              </button>
            </div>
            <h1 className="text-4xl font-bold text-gold playfair-display">{user?.displayName || 'Usuário'}</h1>
            <p className="text-gray-400 mt-1">{user?.email}</p>
          </header>

          {message && <div className="mb-6 p-4 bg-green-900/50 border border-green-500 rounded-lg text-green-300">{message}</div>}
          {error && <div className="mb-6 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-300">{error}</div>}

          <div className="space-y-8">
            <SectionCard title="Informações da Conta">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <InputField
                  label="Apelido"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  icon={<FiUser />}
                  placeholder="Como você quer ser chamado"
                />
                <InputField
                  label="Email"
                  type="email"
                  value={user?.email || ''}
                  onChange={() => {}}
                  icon={<FiMail />}
                  disabled
                />
                <button type="submit" disabled={loading || nickname === user?.displayName} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#8A63D2] text-white font-bold hover:bg-[#7B58BC] transition disabled:opacity-50 disabled:cursor-not-allowed">
                  <FiSave />
                  {loading ? 'Salvando...' : 'Salvar Apelido'}
                </button>
              </form>
            </SectionCard>

            <SectionCard title="Alterar Senha">
              <form onSubmit={handleChangePassword} className="space-y-4">
                <InputField
                  label="Nova Senha"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  icon={<FiLock />}
                  placeholder="Mínimo 6 caracteres"
                />
                <InputField
                  label="Confirmar Nova Senha"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<FiLock />}
                  placeholder="Repita a nova senha"
                />
                <button type="submit" disabled={loading || !newPassword} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-white/10 text-white font-bold hover:bg-white/20 transition disabled:opacity-50">
                  <FiSave />
                  {loading ? 'Alterando...' : 'Alterar Senha'}
                </button>
              </form>
            </SectionCard>

            <SectionCard title="Sair da Conta">
               <p className="text-sm text-gray-400">Isso irá desconectar sua conta deste dispositivo.</p>
               <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-red-600/20 text-red-300 font-bold hover:bg-red-600/40 transition">
                  <FiLogOut />
                  Sair
               </button>
            </SectionCard>
          </div>
        </div>
      </main>

      <AvatarSelectionModal 
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        onSelect={handleAvatarSelect}
        currentAvatar={migrateAvatarPath(user?.photoURL)}
      />
    </div>
  );
} 