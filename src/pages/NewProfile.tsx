import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import {
  campaignService,
  characterService,
  userLimitsService,
} from '../services/firestore';
import { AvatarSelectionModal } from '../components/AvatarSelectionModal';
import { migrateAvatarPath } from '../utils/avatarUtils';
import {
  EditProfileForm,
  ProfileHeaderCard,
  SecuritySettingsForm,
  profileDangerBtnClass,
  profilePageClass,
  profileCardClass,
  profileTitleClass,
} from '../components/profile';

export default function NewProfile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [quotas, setQuotas] = useState<
    { label: string; current: number; limit: number }[]
  >([]);

  const isAdmin = Boolean((user as { isAdmin?: boolean } | null)?.isAdmin);

  useEffect(() => {
    if (!user) return;

    const loadQuotas = async () => {
      try {
        const [limits, characters, gmCampaigns] = await Promise.all([
          userLimitsService.getUserLimits(user.id),
          characterService.getByUserId(user.id),
          campaignService.getByGmId(user.id),
        ]);
        setQuotas([
          {
            label: 'Personagens',
            current: characters.length,
            limit: limits.characterLimit,
          },
          {
            label: 'Campanhas (GM)',
            current: gmCampaigns.length,
            limit: limits.campaignLimit,
          },
        ]);
      } catch (err) {
        console.error('Failed to load profile quotas:', err);
      }
    };

    loadQuotas();
  }, [user]);

  const handleAvatarSelect = async (avatarUrl: string) => {
    setAvatarError('');
    setAvatarMessage('');
    try {
      await updateProfile({ photoURL: avatarUrl });
      setAvatarMessage('Avatar atualizado com sucesso!');
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Falha ao atualizar avatar.');
    } finally {
      setIsAvatarModalOpen(false);
    }
  };

  const handleUpdateDisplayName = async (displayName: string) => {
    await updateProfile({ displayName });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  if (!user) {
    return (
      <div className={`${profilePageClass} flex items-center justify-center`}>
        <p className="inter text-gray-400">Carregando perfil...</p>
      </div>
    );
  }

  return (
    <div className={profilePageClass}>
      <header className="sticky top-0 z-40 border-b border-lilac/20 bg-[#0D0B14] shadow-2xl">
        <div className="nav-safe mx-auto flex max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
              title="Voltar ao Dashboard"
            >
              <FiChevronLeft size={20} />
            </Link>
            <h1 className="playfair-display text-xl font-bold text-soft-white">Meu Perfil</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inter inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/20"
          >
            <FiLogOut />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <ProfileHeaderCard
          displayName={user.displayName}
          email={user.email}
          photoURL={user.photoURL}
          roleLabel={isAdmin ? 'Admin' : 'Jogador'}
          quotas={quotas}
          onChangeAvatar={() => setIsAvatarModalOpen(true)}
        />

        {avatarMessage ? (
          <p
            className="inter rounded-xl border border-green-500/40 bg-[#110E1B] px-4 py-3 text-sm text-green-300"
            role="status"
          >
            {avatarMessage}
          </p>
        ) : null}
        {avatarError ? (
          <p
            className="inter rounded-xl border border-red-500/40 bg-[#110E1B] px-4 py-3 text-sm text-red-300"
            role="alert"
          >
            {avatarError}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <EditProfileForm
            initialDisplayName={user.displayName || ''}
            email={user.email}
            onSubmit={handleUpdateDisplayName}
          />
          <SecuritySettingsForm />
        </div>

        <section className={profileCardClass}>
          <h2 className={`${profileTitleClass} mb-3 border-b border-lilac/15 pb-3`}>
            Sessão
          </h2>
          <p className="inter mb-4 text-sm text-gray-400">
            Desconecta sua conta neste dispositivo.
          </p>
          <button type="button" onClick={handleLogout} className={profileDangerBtnClass}>
            <FiLogOut />
            Sair da conta
          </button>
        </section>
      </main>

      <AvatarSelectionModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        onSelect={handleAvatarSelect}
        currentAvatar={migrateAvatarPath(user.photoURL)}
      />
    </div>
  );
}
