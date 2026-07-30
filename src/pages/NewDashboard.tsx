import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, userLimitsService } from '../services/firestore';
import type { Campaign, Character } from '../types';
import Header from '../components/Header';
import {
  CampaignActionModal,
  CampaignGrid,
  CharacterCreateModal,
  CharacterDeleteModal,
  CharacterGrid,
  UserHeroHeader,
} from '../components/dashboard';

export default function NewDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.displayName?.split(' ')[0] || 'Aventureiro';

  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<Character | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [userLimits, setUserLimits] = useState({
    characterLimit: 5,
    campaignLimit: 3,
  });

  const ownedCampaignCount = campaigns.filter((c) => c.gmId === user?.id).length;

  useEffect(() => {
    if (!user) return;

    const fetchCampaigns = async () => {
      setLoadingCampaigns(true);
      const gmCampaigns = await campaignService.getByGmId(user.id);
      const playerCampaigns = await campaignService.getByPlayerId(user.id);
      const allCampaigns = [...gmCampaigns, ...playerCampaigns];
      const uniqueCampaigns = allCampaigns.filter(
        (campaign, index, self) => index === self.findIndex((c) => c.id === campaign.id)
      );
      setCampaigns(uniqueCampaigns);
      setLoadingCampaigns(false);
    };

    const fetchCharacters = async () => {
      setLoadingCharacters(true);
      const userCharacters = await characterService.getByUserId(user.id);
      setCharacters(userCharacters);
      setLoadingCharacters(false);
    };

    const fetchUserLimits = async () => {
      const limits = await userLimitsService.getUserLimits(user.id);
      setUserLimits(limits);
    };

    fetchCampaigns();
    fetchCharacters();
    fetchUserLimits();
  }, [user]);

  const refreshCampaigns = async () => {
    if (!user) return;
    const gmCampaigns = await campaignService.getByGmId(user.id);
    const playerCampaigns = await campaignService.getByPlayerId(user.id);
    const allCampaigns = [...gmCampaigns, ...playerCampaigns];
    const uniqueCampaigns = allCampaigns.filter(
      (campaign, index, self) => index === self.findIndex((c) => c.id === campaign.id)
    );
    setCampaigns(uniqueCampaigns);
  };

  const handleCreateCharacter = async (name: string) => {
    if (!user) return;

    if (characters.length >= userLimits.characterLimit) {
      throw new Error('character_limit');
    }

    const newCharacterId = await characterService.createDefault(user.id, name);
    setIsCharacterModalOpen(false);
    navigate(`/characters/${newCharacterId}`);
  };

  const handleCreateCampaign = async (payload: {
    name: string;
    description: string;
    imgUrl?: string;
    isPublic?: boolean;
    maxPlayers?: number;
    requirements?: string;
  }) => {
    if (!user) return;

    if (ownedCampaignCount >= userLimits.campaignLimit) {
      throw new Error('campaign_limit');
    }

    const newCampaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'> = {
      name: payload.name,
      description: payload.description,
      gmId: user.id,
      playerIds: [],
      status: 'planning',
      magicCardBoards: { [user.id]: [] },
      isPublic: payload.isPublic ?? false,
      maxPlayers: payload.maxPlayers ?? 4,
      currentPlayersCount: 0,
      requirements: payload.requirements ?? '',
      ...(payload.imgUrl ? { imgUrl: payload.imgUrl } : {}),
    };
    const newCampaignId = await campaignService.create(newCampaign);
    setIsCampaignModalOpen(false);
    navigate(`/campaigns/${newCampaignId}/manage`);
  };

  const handleDeleteCharacter = async () => {
    if (!characterToDelete) return;

    try {
      setIsDeleting(true);
      await characterService.delete(characterToDelete.id!);
      setCharacters((prev) => prev.filter((char) => char.id !== characterToDelete.id));
      setIsDeleteModalOpen(false);
      setCharacterToDelete(null);
    } catch (error) {
      console.error('Error deleting character:', error);
      window.alert('Erro ao deletar personagem. Tente novamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleJoinCampaign = async (joinLink: string) => {
    if (!user) return;

    const campaignIdMatch = joinLink.match(/\/campaigns\/([^/?#]+)/);
    if (!campaignIdMatch) {
      window.alert('Link de campanha inválido. Verifique se copiou o link completo.');
      throw new Error('invalid_link');
    }

    const campaignId = campaignIdMatch[1];
    const campaign = await campaignService.getById(campaignId);
    if (!campaign) {
      window.alert('Campanha não encontrada. Verifique se o link está correto.');
      throw new Error('not_found');
    }

    if (campaign.playerIds.includes(user.id) || campaign.gmId === user.id) {
      window.alert('Você já faz parte desta campanha.');
      throw new Error('already_member');
    }

    await campaignService.update(campaignId, {
      playerIds: [...campaign.playerIds, user.id],
    });
    await refreshCampaigns();
    setIsCampaignModalOpen(false);
    window.alert('Você entrou na campanha com sucesso!');
    navigate(`/campaigns/${campaignId}`);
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
              campaignLimit={userLimits.campaignLimit}
              onOpenCampaignModal={() => setIsCampaignModalOpen(true)}
            />

            <CharacterGrid
              characters={characters}
              loading={loadingCharacters}
              characterLimit={userLimits.characterLimit}
              onCreate={() => setIsCharacterModalOpen(true)}
              onOpen={(character) => navigate(`/characters/${character.id}`)}
              onDelete={(character) => {
                setCharacterToDelete(character);
                setIsDeleteModalOpen(true);
              }}
            />
          </div>
        </main>
      </div>

      <CampaignActionModal
        open={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        ownedCount={ownedCampaignCount}
        campaignLimit={userLimits.campaignLimit}
        onCreate={handleCreateCampaign}
        onJoin={handleJoinCampaign}
      />

      <CharacterCreateModal
        open={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        characterCount={characters.length}
        characterLimit={userLimits.characterLimit}
        onCreate={handleCreateCharacter}
      />

      <CharacterDeleteModal
        open={isDeleteModalOpen}
        characterName={characterToDelete?.nome || ''}
        loading={isDeleting}
        onClose={() => {
          if (isDeleting) return;
          setIsDeleteModalOpen(false);
          setCharacterToDelete(null);
        }}
        onConfirm={handleDeleteCharacter}
      />
    </>
  );
}
