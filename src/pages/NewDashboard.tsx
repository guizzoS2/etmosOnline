import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useDashboardData, type JoinCampaignResult } from '../hooks/useDashboardData';
import type { Character } from '../types';
import Header from '../components/Header';
import {
  CampaignActionModal,
  CampaignGrid,
  CharacterCreateModal,
  CharacterDeleteModal,
  CharacterGrid,
  UserHeroHeader,
} from '../components/dashboard';

const JOIN_ERRORS: Record<Exclude<JoinCampaignResult, { ok: true }>['reason'], string> = {
  invalid_link: 'Link de campanha inválido. Verifique se copiou o link completo.',
  not_found: 'Campanha não encontrada. Verifique se o link está correto.',
  already_member: 'Você já faz parte desta campanha.',
};

export default function NewDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.displayName?.split(' ')[0] || 'Aventureiro';
  const {
    characters,
    loadingCharacters,
    campaigns,
    loadingCampaigns,
    limits,
    ownedCampaignCount,
    createCharacter,
    createCampaign,
    joinCampaign,
    deleteCharacter,
  } = useDashboardData(user?.id);

  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<Character | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCreateCharacter = async (name: string) => {
    const newCharacterId = await createCharacter(name);
    setIsCharacterModalOpen(false);
    navigate(`/characters/${newCharacterId}`);
  };

  const handleCreateCampaign = async (payload: Parameters<typeof createCampaign>[0]) => {
    const newCampaignId = await createCampaign(payload);
    setIsCampaignModalOpen(false);
    navigate(`/campaigns/${newCampaignId}/manage`);
  };

  const handleJoinCampaign = async (joinLink: string) => {
    const result = await joinCampaign(joinLink);
    if (!result.ok) {
      window.alert(JOIN_ERRORS[result.reason]);
      throw new Error(result.reason);
    }
    setIsCampaignModalOpen(false);
    window.alert('Você entrou na campanha com sucesso!');
    navigate(`/campaigns/${result.campaignId}`);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setCharacterToDelete(null);
  };

  const handleDeleteCharacter = async () => {
    if (!characterToDelete?.id) return;
    try {
      setIsDeleting(true);
      await deleteCharacter(characterToDelete.id);
      setCharacterToDelete(null);
    } catch (error) {
      console.error('Error deleting character:', error);
      window.alert('Não deu para excluir o personagem. Confira a conexão e tente de novo.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="inter min-h-[100dvh] bg-[#0D0B14] text-soft-white">
        <Header />

        <main className="content-safe pb-12">
          <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8 sm:space-y-16">
            <UserHeroHeader displayName={displayName} />

            <CampaignGrid
              campaigns={campaigns}
              loading={loadingCampaigns}
              userId={user?.id || ''}
              campaignLimit={limits.campaignLimit}
              onOpenCampaignModal={() => setIsCampaignModalOpen(true)}
            />

            <CharacterGrid
              characters={characters}
              loading={loadingCharacters}
              characterLimit={limits.characterLimit}
              onCreate={() => setIsCharacterModalOpen(true)}
              onOpen={(character) => navigate(`/characters/${character.id}`)}
              onDelete={setCharacterToDelete}
            />
          </div>
        </main>
      </div>

      <CampaignActionModal
        open={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        ownedCount={ownedCampaignCount}
        campaignLimit={limits.campaignLimit}
        onCreate={handleCreateCampaign}
        onJoin={handleJoinCampaign}
      />

      <CharacterCreateModal
        open={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        characterCount={characters.length}
        characterLimit={limits.characterLimit}
        onCreate={handleCreateCharacter}
      />

      <CharacterDeleteModal
        open={characterToDelete !== null}
        characterName={characterToDelete?.nome || ''}
        loading={isDeleting}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteCharacter}
      />
    </>
  );
}
