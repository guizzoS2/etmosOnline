import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FiUser, 
  FiMail, 
  FiLock, 
  FiCamera, 
  FiSave,
  FiEye,
  FiEyeOff,
  FiLogOut
} from 'react-icons/fi';

export default function Profile() {
  const { user, updatePassword, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  // Form states
  const [nickname, setNickname] = useState(user?.displayName || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false
  });
  
  // Profile picture states
  const [profilePicture, setProfilePicture] = useState(user?.photoURL || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      // Update display name
      if (nickname !== user?.displayName) {
        await updateProfile({ displayName: nickname });
      }

      // TODO: Upload profile picture to Firebase Storage
      if (selectedFile) {
        // This would upload to Firebase Storage and get the URL
        // For now, we'll just use the preview URL
        setProfilePicture(previewUrl);
        setSelectedFile(null);
        setPreviewUrl('');
      }

      setMessage('Perfil atualizado com sucesso!');
    } catch (error: any) {
      setError('Erro ao atualizar perfil: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (newPassword.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      await updatePassword(newPassword);
      setMessage('Senha alterada com sucesso!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setError('Erro ao alterar senha: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = (field: 'old' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error: any) {
      setError('Erro ao fazer logout: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white font-sans">
      {/* Header */}
      <header className="fixed w-full z-20 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
          <div className="flex items-center gap-8">
            <div className="text-2xl font-serif font-bold text-etmos-gold tracking-wide">Etmos RPG</div>
            <Link to="/" className="text-etmos-gold font-semibold hover:underline text-lg">Home</Link>
            <Link to="/dashboard" className="text-etmos-gold font-semibold hover:underline text-lg">Dash</Link>
            <span className="text-etmos-gold font-semibold text-lg border-b-2 border-etmos-gold">Perfil</span>
          </div>
          <nav className="flex gap-4 items-center">
            <Link to="/profile" className="ml-4 flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition">
              <FiUser size={28} />
            </Link>
          </nav>
        </div>
      </header>

      <div className="pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-6">
          <h1 className="text-4xl font-bold text-etmos-gold mb-8 font-serif text-center">Meu Perfil</h1>

          {/* Messages */}
          {message && (
            <div className="mb-6 p-4 bg-green-600/20 border border-green-500 rounded-lg text-green-200">
              {message}
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 bg-red-600/20 border border-red-500 rounded-lg text-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Profile Information */}
            <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Informações do Perfil</h2>
              
              {/* Profile Picture Section */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-etmos-gold mb-3">Foto do Perfil</label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-etmos-dark border-2 border-etmos-gold overflow-hidden">
                      {(previewUrl || profilePicture) ? (
                        <img 
                          src={previewUrl || profilePicture} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FiUser size={32} className="text-etmos-gold" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="profile-picture"
                    />
                    <label
                      htmlFor="profile-picture"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold cursor-pointer hover:bg-opacity-90 transition"
                    >
                      <FiCamera size={16} />
                      Alterar Foto
                    </label>
                    {selectedFile && (
                      <p className="text-xs text-gray-400 mt-1">
                        Arquivo selecionado: {selectedFile.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                {/* Nickname */}
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">
                    <FiUser className="inline mr-2" />
                    Apelido
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                    placeholder="Seu apelido"
                  />
                </div>

                {/* Email (read-only) */}
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">
                    <FiMail className="inline mr-2" />
                    Email
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-3 py-2 rounded-lg bg-etmos-dark/50 text-gray-400 border border-etmos-gold/20 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-400 mt-1">O email não pode ser alterado</p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition disabled:opacity-50"
                >
                  <FiSave size={16} />
                  {loading ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Alterar Senha</h2>
              
              <form onSubmit={handleChangePassword} className="space-y-4">
                {/* Old Password */}
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">
                    <FiLock className="inline mr-2" />
                    Senha Atual
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.old ? 'text' : 'password'}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      className="w-full px-3 py-2 pr-10 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                      placeholder="Digite sua senha atual"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('old')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-etmos-gold"
                    >
                      {showPasswords.old ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">
                    <FiLock className="inline mr-2" />
                    Nova Senha
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 pr-10 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                      placeholder="Digite sua nova senha"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-etmos-gold"
                    >
                      {showPasswords.new ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">
                    <FiLock className="inline mr-2" />
                    Confirmar Nova Senha
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 pr-10 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                      placeholder="Confirme sua nova senha"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-etmos-gold"
                    >
                      {showPasswords.confirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition disabled:opacity-50"
                >
                  <FiLock size={16} />
                  {loading ? 'Alterando...' : 'Alterar Senha'}
                </button>
              </form>

              <div className="mt-4 p-3 bg-etmos-dark/50 rounded-lg">
                <p className="text-xs text-gray-400">
                  <strong>Dica:</strong> Use uma senha forte com pelo menos 6 caracteres, incluindo letras, números e símbolos.
                </p>
              </div>

              {/* Logout Button */}
              <div className="mt-6 pt-6 border-t border-etmos-gold/30">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition"
                >
                  <FiLogOut size={16} />
                  Sair da Conta
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 