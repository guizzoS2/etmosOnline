import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, userService, chatService } from '../services/firestore';
import type { Campaign, Character, Creature } from '../types';
import {
  FiUser,
  FiHeart,
  FiZap,
  FiPlus,
  FiCopy,
  FiChevronLeft,
  FiExternalLink,
  FiTrash2,
  FiUserMinus,
  FiEye,
  FiEyeOff,
  FiDribbble,
} from 'react-icons/fi';
import Modal from '../components/Modal';
import { creatureService } from '../services/firestore/creatureService';
import {
  CampaignForm,
  type CampaignFormValues,
  CampaignRequestsPanel,
  campaignPageClass,
  campaignPanelClass,
  campaignNestedClass,
  campaignInputClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTabActiveClass,
  campaignTabIdleClass,
  campaignTitleClass,
  campaignLabelClass,
  MANAGE_TABS,
  STATUS_LABEL,
  STATUS_BADGE_CLASS,
  type CampaignManageTab,
} from '../components/campaign';

interface PrivateRollResult {
  dice1: number;
  dice2: number;
  bonus: number;
  total: number;
  timestamp: string;
}

const entityCardClass =
  'group relative cursor-pointer rounded-lg border border-lilac/15 bg-[#1A1625] p-3 transition-colors hover:border-gold/30 lg:p-4';

export default function NewCampaignManage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CampaignManageTab>('overview');
  const [savingCampaign, setSavingCampaign] = useState(false);

  const [newStatus, setNewStatus] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [campaignDescription, setCampaignDescription] = useState('');

  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [campaignUsers, setCampaignUsers] = useState<
    { userId: string; userName: string; characterCount: number }[]
  >([]);

  const [gmCharacters, setGmCharacters] = useState<Character[]>([]);
  const [campaignNpcs, setCampaignNpcs] = useState<Character[]>([]);
  const [showAddNpcModal, setShowAddNpcModal] = useState(false);
  const [isCreateNpcModalOpen, setIsCreateNpcModalOpen] = useState(false);
  const [newNpcName, setNewNpcName] = useState('');

  const [diceBonus, setDiceBonus] = useState(0);
  const [isRollPublic, setIsRollPublic] = useState(false);
  const [lastRoll, setLastRoll] = useState<PrivateRollResult | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [isCreatureModalOpen, setIsCreatureModalOpen] = useState(false);
  const [creatureModalTab, setCreatureModalTab] = useState<'my' | 'favorites'>('my');
  const [allCreatures, setAllCreatures] = useState<Creature[]>([]);
  const [campaignCreatures, setCampaignCreatures] = useState<Creature[]>([]);
  const [myCreatures, setMyCreatures] = useState<Creature[]>([]);
  const [favoritedCreatures, setFavoritedCreatures] = useState<Creature[]>([]);

  const isOwner = campaign?.gmId === user?.id;
  const inviteLink = `${window.location.origin}/campaigns/${campaignId}`;

  useEffect(() => {
    if (!campaignId || !user) return;

    const loadCampaign = async () => {
      try {
        setLoading(true);
        const campaignData = await campaignService.getById(campaignId);

        if (!campaignData) {
          setError('Campanha não encontrada');
          return;
        }

        if (campaignData.gmId !== user.id) {
          setError('Você não tem permissão para gerenciar esta campanha');
          return;
        }

        setCampaign(campaignData);
        setCampaignName(campaignData.name);
        setCampaignDescription(campaignData.description);
        setNewStatus(campaignData.status);

        const characters = await characterService.getByCampaignId(campaignId);
        setCampaignCharacters(characters);

        await updateCampaignUsers(characters);

        const gmChars = await characterService.getByUserId(user.id);
        setGmCharacters(gmChars);

        if (campaignData.npcIds) {
          const npcCharacters = gmChars.filter((char) =>
            campaignData.npcIds?.includes(char.id!),
          );
          setCampaignNpcs(npcCharacters);
        }
      } catch (err) {
        console.error('Error loading campaign:', err);
        setError('Erro ao carregar campanha');
      } finally {
        setLoading(false);
      }
    };

    loadCampaign();
  }, [campaignId, user]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = creatureService.onAllCreaturesChange(user.id, (creatures) => {
      setAllCreatures(creatures);
      setMyCreatures(creatures.filter((c) => c.createdBy === user.id));
      setFavoritedCreatures(creatures.filter((c) => c.favoritedBy.includes(user.id)));
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (campaign?.creatureIds && allCreatures.length > 0) {
      const creatures = allCreatures.filter((c) => campaign.creatureIds!.includes(c.id!));
      setCampaignCreatures(creatures);
    } else {
      setCampaignCreatures([]);
    }
  }, [campaign?.creatureIds, allCreatures]);

  const handleCampaignFormSubmit = async (values: CampaignFormValues) => {
    if (!campaignId) return;
    try {
      setSavingCampaign(true);
      const updatedData = {
        name: values.name,
        description: values.description,
        status: values.status,
        imgUrl: values.imgUrl,
        isPublic: values.isPublic,
        maxPlayers: values.maxPlayers,
        requirements: values.requirements,
        currentPlayersCount: campaign?.playerIds?.length ?? 0,
      };
      await campaignService.update(campaignId, updatedData);
      setCampaignName(values.name);
      setCampaignDescription(values.description);
      setNewStatus(values.status);
      setCampaign((prev) => (prev ? { ...prev, ...updatedData } : null));
      alert('Campanha atualizada com sucesso!');
    } finally {
      setSavingCampaign(false);
    }
  };

  const rollDice = async () => {
    if (!user || !campaignId) return;

    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + diceBonus;

    const rollData = {
      dice1,
      dice2,
      bonus: diceBonus,
      total,
      timestamp: new Date().toLocaleTimeString(),
    };

    setLastRoll(rollData);

    if (isRollPublic) {
      await chatService.sendMessage(campaignId, {
        userId: user.id,
        userName: user.displayName || 'Mestre',
        message: `Rolou ${total} (${dice1} + ${dice2} + ${diceBonus})`,
        type: 'dice',
        isPrivate: false,
        diceResult: {
          dice1,
          dice2,
          bonus: diceBonus,
          total,
          attribute: 'Rolagem do Mestre',
        },
      });
    }
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    alert('Link de convite copiado!');
  };

  const addCharacterAsNpc = async (characterId: string) => {
    if (!campaignId || !campaign) return;

    const currentNpcIds = campaign.npcIds || [];
    if (currentNpcIds.includes(characterId)) return;

    const updatedNpcIds = [...currentNpcIds, characterId];
    await campaignService.update(campaignId, { npcIds: updatedNpcIds });

    const updatedCampaign = await campaignService.getById(campaignId);
    setCampaign(updatedCampaign);

    const npcCharacters = gmCharacters.filter((char) => updatedNpcIds.includes(char.id!));
    setCampaignNpcs(npcCharacters);
    setShowAddNpcModal(false);
  };

  const handleCreateNpc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newNpcName || !campaignId || !campaign) return;

    try {
      const newNpcId = await characterService.createDefault(user.id, newNpcName);

      const currentNpcIds = campaign.npcIds || [];
      const updatedNpcIds = [...currentNpcIds, newNpcId];
      await campaignService.update(campaignId, { npcIds: updatedNpcIds });

      const updatedCampaign = await campaignService.getById(campaignId);
      setCampaign(updatedCampaign);

      const npcCharacters = gmCharacters.filter((char) => updatedNpcIds.includes(char.id!));
      const newCharacter = await characterService.getById(newNpcId);
      if (newCharacter) {
        setCampaignNpcs([...npcCharacters, newCharacter]);
      }

      setIsCreateNpcModalOpen(false);
      setNewNpcName('');
      navigate(`/characters/${newNpcId}?redirect=campaign-manage&campaignId=${campaignId}`);
    } catch (error) {
      console.error('Failed to create NPC:', error);
      alert('Ocorreu um erro ao criar o NPC.');
    }
  };

  const removeCharacterAsNpc = async (characterId: string) => {
    if (!campaignId || !campaign) return;

    const currentNpcIds = campaign.npcIds || [];
    const updatedNpcIds = currentNpcIds.filter((id) => id !== characterId);

    await campaignService.update(campaignId, { npcIds: updatedNpcIds });

    const updatedCampaign = await campaignService.getById(campaignId);
    setCampaign(updatedCampaign);

    const npcCharacters = gmCharacters.filter((char) => updatedNpcIds.includes(char.id!));
    setCampaignNpcs(npcCharacters);
  };

  const getAvailableCharactersForNpc = () => {
    const currentNpcIds = campaign?.npcIds || [];
    return gmCharacters.filter(
      (char) => !currentNpcIds.includes(char.id!) && char.campaignId !== campaignId,
    );
  };

  const removeCharacterFromCampaign = async (characterId: string) => {
    if (!characterId || !campaignId) return;

    await characterService.update(characterId, { campaignId: null as any });

    const characters = await characterService.getByCampaignId(campaignId);
    setCampaignCharacters(characters);
    await updateCampaignUsers(characters);
  };

  const removeUserFromCampaign = async (userId: string) => {
    if (!userId || !campaignId || !campaign) return;

    const updatedPlayerIds = campaign.playerIds.filter((playerId) => playerId !== userId);
    await campaignService.update(campaignId, {
      playerIds: updatedPlayerIds,
      currentPlayersCount: updatedPlayerIds.length,
    });

    const userCharacters = campaignCharacters.filter((char) => char.userId === userId);
    for (const character of userCharacters) {
      await characterService.update(character.id!, { campaignId: null as any });
    }

    const updatedCampaign = await campaignService.getById(campaignId);
    setCampaign(updatedCampaign);

    const characters = await characterService.getByCampaignId(campaignId);
    setCampaignCharacters(characters);
    await updateCampaignUsers(characters);
  };

  const updateCampaignUsers = async (characters: Character[]) => {
    const userIds = [...new Set(characters.map((char) => char.userId))];
    if (campaign?.gmId && !userIds.includes(campaign.gmId)) {
      userIds.push(campaign.gmId);
    }

    try {
      const userData = await userService.getByIds(userIds);

      const updatedUsers = userIds.map((userId) => {
        const userCharacters = characters.filter((char) => char.userId === userId);
        const userInfo = userData[userId];
        return {
          userId,
          userName: userInfo?.displayName || `Usuário ${userId.slice(-4)}`,
          characterCount: userCharacters.length,
        };
      });

      setCampaignUsers(updatedUsers);
    } catch (error) {
      console.error('Error fetching user data:', error);
      const updatedUsers = userIds.map((userId) => ({
        userId,
        userName: `Usuário ${userId.slice(-4)}`,
        characterCount: characters.filter((char) => char.userId === userId).length,
      }));
      setCampaignUsers(updatedUsers);
    }
  };

  const handleDeleteCampaign = async () => {
    if (!campaignId) return;
    try {
      await campaignService.delete(campaignId);
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to delete campaign:', error);
      alert('Houve um erro ao deletar a campanha.');
    }
  };

  const addCreatureToCampaign = async (creatureId: string) => {
    if (!campaignId || !campaign) return;

    const currentCreatureIds = campaign.creatureIds || [];
    if (currentCreatureIds.includes(creatureId)) {
      alert('Esta criatura já foi adicionada.');
      return;
    }

    const updatedCreatureIds = [...currentCreatureIds, creatureId];
    await campaignService.update(campaignId, { creatureIds: updatedCreatureIds });

    setCampaign((prev) => (prev ? { ...prev, creatureIds: updatedCreatureIds } : null));
  };

  const removeCreatureFromCampaign = async (creatureId: string) => {
    if (!campaignId || !campaign) return;

    const currentCreatureIds = campaign.creatureIds || [];
    const updatedCreatureIds = currentCreatureIds.filter((id) => id !== creatureId);

    await campaignService.update(campaignId, { creatureIds: updatedCreatureIds });
    setCampaign((prev) => (prev ? { ...prev, creatureIds: updatedCreatureIds } : null));
  };

  if (loading) {
    return (
      <div className={`${campaignPageClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-gold" />
          <p className="text-gold">Carregando gerenciamento...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${campaignPageClass} flex items-center justify-center`}>
        <div className="p-4 text-center">
          <p className="mb-4 text-xl text-red-400">{error}</p>
          <Link to="/dashboard" className="text-gold hover:underline">
            Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return <Navigate to={`/campaigns/${campaignId}`} replace />;
  }

  const statusKey = newStatus || campaign?.status || 'planning';

  return (
    <div className={campaignPageClass}>
      <header className="sticky top-0 z-50 border-b border-lilac/20 bg-[#0D0B14]">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to={`/campaigns/${campaignId}`}
            className="flex-shrink-0 rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-soft-white transition-colors hover:border-gold hover:text-gold"
            title="Voltar para a Mesa"
          >
            <FiChevronLeft size={20} />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="playfair-display truncate text-lg font-bold text-gold sm:text-xl">
              Gerenciar Campanha
            </h1>
            <p className="inter truncate text-xs text-gray-400 sm:text-sm">{campaign?.name}</p>
          </div>
          <span
            className={`inter hidden shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold sm:inline ${STATUS_BADGE_CLASS[statusKey] || STATUS_BADGE_CLASS.planning}`}
          >
            {STATUS_LABEL[statusKey] || statusKey}
          </span>
        </div>

        <nav
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8"
          aria-label="Abas de gerenciamento"
        >
          {MANAGE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? campaignTabActiveClass : campaignTabIdleClass}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className={campaignPanelClass}>
              <h2 className={`${campaignTitleClass} mb-4`}>Lore da Campanha</h2>
              <div className={campaignNestedClass}>
                <p className="inter whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                  {campaignDescription || 'Nenhuma descrição definida.'}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className={campaignLabelClass}>Status</span>
                <span
                  className={`inter rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE_CLASS[statusKey] || STATUS_BADGE_CLASS.planning}`}
                >
                  {STATUS_LABEL[statusKey] || statusKey}
                </span>
              </div>
            </section>

            <section className={campaignPanelClass}>
              <h2 className={`${campaignTitleClass} mb-2`}>Convidar Jogadores</h2>
              <p className="inter mb-4 text-sm text-gray-400">
                Compartilhe este link para que outros jogadores possam ver a campanha.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
                  className={`${campaignInputClass} text-gray-400`}
                />
                <button
                  type="button"
                  onClick={copyInviteLink}
                  className={campaignSecondaryBtnClass}
                  title="Copiar link"
                >
                  <FiCopy />
                </button>
              </div>
            </section>

            <section className={`${campaignPanelClass} lg:col-span-2`}>
              <h2 className={`${campaignTitleClass} mb-4`}>Rolagem de Dados</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className={campaignNestedClass}>
                  <label htmlFor="dice-bonus" className={campaignLabelClass}>
                    Bônus
                  </label>
                  <input
                    id="dice-bonus"
                    type="number"
                    value={diceBonus}
                    onChange={(e) => setDiceBonus(parseInt(e.target.value, 10) || 0)}
                    className={campaignInputClass}
                  />
                </div>
                <div className={campaignNestedClass}>
                  <span className={campaignLabelClass}>Visibilidade</span>
                  <button
                    type="button"
                    onClick={() => setIsRollPublic(!isRollPublic)}
                    className={`${campaignSecondaryBtnClass} w-full`}
                  >
                    {isRollPublic ? <FiEye /> : <FiEyeOff />}
                    <span>{isRollPublic ? 'Pública' : 'Privada'}</span>
                  </button>
                </div>
                <div className={`${campaignNestedClass} flex items-end`}>
                  <button
                    type="button"
                    onClick={rollDice}
                    className={`${campaignPrimaryBtnClass} w-full py-3`}
                  >
                    <FiDribbble /> Rolar 2d6 + Bônus
                  </button>
                </div>
              </div>
              {lastRoll && (
                <div className={`${campaignNestedClass} mt-4 text-center`}>
                  <p className="inter text-sm text-gray-400">
                    Última rolagem ({lastRoll.timestamp})
                  </p>
                  <p className="playfair-display text-2xl font-bold text-gold">
                    {lastRoll.total}
                    <span className="inter text-base font-normal text-gray-300">
                      {' '}
                      ({lastRoll.dice1} + {lastRoll.dice2} + {lastRoll.bonus})
                    </span>
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'players' && (
          <div className="space-y-6">
            <section className={campaignPanelClass}>
              <h2 className={`${campaignTitleClass} mb-4`}>Jogadores na Campanha</h2>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {campaignCharacters.map((character) => {
                  const handleCharacterClick = () => {
                    navigate(`/characters/${character.id}`);
                  };

                  const handleRemoveClick = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    if (confirm(`Remover ${character.nome} da campanha?`)) {
                      removeCharacterFromCampaign(character.id!);
                    }
                  };

                  return (
                    <div key={character.id} onClick={handleCharacterClick} className={entityCardClass}>
                      <div className="mb-3 flex items-start justify-between">
                        <h4 className="inter text-sm font-bold text-gold lg:text-base">
                          {character.nome}
                        </h4>
                        <div className="flex items-center gap-1">
                          <div
                            className="rounded-full p-1 text-gray-400 opacity-100 transition group-hover:text-soft-white lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                            title="Abrir ficha"
                          >
                            <FiExternalLink size={14} />
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveClick}
                            className="rounded-full p-1 text-red-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                            title="Remover personagem"
                          >
                            <FiUserMinus size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="inter mb-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <div>
                          <span className="text-gray-400">Nível:</span> {character.nivel}
                        </div>
                        <div>
                          <span className="text-gray-400">Idade:</span> {character.idade}
                        </div>
                        <div className="flex items-center gap-2">
                          <FiHeart className="text-red-400" size={14} />{' '}
                          {character.ferimentos.current}/{character.ferimentos.max}
                        </div>
                        <div className="flex items-center gap-2">
                          <FiZap className="text-yellow-400" size={14} />{' '}
                          {character.fadiga.current}/{character.fadiga.max}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 rounded-md border border-lilac/10 bg-[#0D0B14] p-2">
                        <div className="text-center">
                          <div className="text-xs text-red-400">Alma</div>
                          <div className="font-bold">{character.atributos.alma}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-yellow-400">Corpo</div>
                          <div className="font-bold">{character.atributos.corpo}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-blue-400">Mente</div>
                          <div className="font-bold">{character.atributos.mente}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {campaignCharacters.length === 0 && (
                  <p className="inter col-span-full text-gray-400">Nenhum jogador nesta campanha.</p>
                )}
              </div>
            </section>

            <section className={campaignPanelClass}>
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddNpcModal(true)}
                  className={campaignSecondaryBtnClass}
                >
                  <FiPlus /> Adicionar Existente
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreateNpcModalOpen(true)}
                  className={campaignPrimaryBtnClass}
                >
                  <FiPlus /> Criar Novo NPC
                </button>
              </div>
              <h2 className={`${campaignTitleClass} mb-4`}>Gerenciar NPCs</h2>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {campaignNpcs.map((npc) => {
                  const handleNpcClick = () => {
                    navigate(`/characters/${npc.id}?campaignId=${campaignId}`);
                  };

                  const handleRemoveClick = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    removeCharacterAsNpc(npc.id!);
                  };

                  return (
                    <div key={npc.id} onClick={handleNpcClick} className={entityCardClass}>
                      <div className="mb-3 flex items-start justify-between">
                        <h4 className="inter text-sm font-bold text-gold lg:text-base">{npc.nome}</h4>
                        <div className="flex items-center gap-1">
                          <div
                            className="rounded-full p-1 text-gray-400 opacity-100 transition group-hover:text-soft-white lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                            title="Abrir ficha"
                          >
                            <FiExternalLink size={14} />
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveClick}
                            className="rounded-full p-1 text-red-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                            title="Remover NPC"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="inter mb-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <div>
                          <span className="text-gray-400">Nível:</span> {npc.nivel}
                        </div>
                        <div>
                          <span className="text-gray-400">Idade:</span> {npc.idade}
                        </div>
                        <div className="flex items-center gap-2">
                          <FiHeart className="text-red-400" size={14} /> {npc.ferimentos.current}/
                          {npc.ferimentos.max}
                        </div>
                        <div className="flex items-center gap-2">
                          <FiZap className="text-yellow-400" size={14} /> {npc.fadiga.current}/
                          {npc.fadiga.max}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 rounded-md border border-lilac/10 bg-[#0D0B14] p-2">
                        <div className="text-center">
                          <div className="text-xs text-red-400">Alma</div>
                          <div className="font-bold">{npc.atributos.alma}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-yellow-400">Corpo</div>
                          <div className="font-bold">{npc.atributos.corpo}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-blue-400">Mente</div>
                          <div className="font-bold">{npc.atributos.mente}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {campaignNpcs.length === 0 && (
                  <p className="inter col-span-full text-gray-400">Nenhum NPC adicionado.</p>
                )}
              </div>
            </section>

            <section className={campaignPanelClass}>
              <h2 className={`${campaignTitleClass} mb-4`}>Gerenciar Usuários</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {campaignUsers.map((u) => (
                  <div
                    key={u.userId}
                    className="flex items-center justify-between rounded-lg border border-lilac/15 bg-[#1A1625] p-3"
                  >
                    <div className="flex items-center gap-3">
                      <FiUser className="text-gold" />
                      <div>
                        <p className="inter font-semibold">
                          {u.userName}{' '}
                          {u.userId === campaign?.gmId && (
                            <span className="inter ml-1 rounded-full border border-gold/40 bg-[#0D0B14] px-1.5 py-0.5 text-xs text-gold">
                              GM
                            </span>
                          )}
                        </p>
                        <p className="inter text-xs text-gray-400">
                          {u.characterCount} personagem(s)
                        </p>
                      </div>
                    </div>
                    {u.userId !== campaign?.gmId && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Remover este usuário e todos os seus personagens?')) {
                            removeUserFromCampaign(u.userId);
                          }
                        }}
                        className="rounded-full p-2 text-red-500 transition hover:bg-red-500/10 hover:text-red-400"
                        title="Remover usuário"
                      >
                        <FiUserMinus size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'creatures' && (
          <section className={campaignPanelClass}>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsCreatureModalOpen(true)}
                className={campaignPrimaryBtnClass}
              >
                <FiPlus /> Adicionar Criatura
              </button>
            </div>
            <h2 className={`${campaignTitleClass} mb-4`}>Criaturas da Campanha</h2>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {campaignCreatures.map((creature) => {
                const handleCreatureClick = () => {
                  navigate(`/campaigns/${campaignId}/creatures/${creature.id}`);
                };

                const handleRemoveClick = (e: React.MouseEvent) => {
                  e.stopPropagation();
                  removeCreatureFromCampaign(creature.id!);
                };

                return (
                  <div key={creature.id} onClick={handleCreatureClick} className={entityCardClass}>
                    <div className="mb-1 flex items-start justify-between">
                      <h4 className="inter text-sm font-bold text-gold lg:text-base">
                        {creature.nome}
                      </h4>
                      <div className="flex items-center gap-1">
                        <div
                          className="rounded-full p-1 text-gray-400 opacity-100 transition group-hover:text-soft-white lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                          title="Abrir ficha"
                        >
                          <FiExternalLink size={14} />
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveClick}
                          className="rounded-full p-1 text-red-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                          title="Remover Criatura"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="inter text-xs text-gray-400">
                      Nível {creature.nivel} • {creature.complexidade}
                    </div>
                  </div>
                );
              })}
              {campaignCreatures.length === 0 && (
                <p className="inter col-span-full text-gray-400">Nenhuma criatura adicionada.</p>
              )}
            </div>
          </section>
        )}

        {activeTab === 'requests' && campaignId ? (
          <CampaignRequestsPanel campaignId={campaignId} />
        ) : null}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <section className={campaignPanelClass}>
              <h2 className={`${campaignTitleClass} mb-4`}>Configurações Gerais</h2>
              <CampaignForm
                mode="edit"
                embedded
                submitting={savingCampaign}
                initialValues={{
                  name: campaignName,
                  description: campaignDescription,
                  status: newStatus as Campaign['status'],
                  imgUrl: campaign?.imgUrl || '',
                  isPublic: campaign?.isPublic ?? false,
                  maxPlayers: campaign?.maxPlayers ?? 4,
                  requirements: campaign?.requirements || '',
                }}
                onSubmit={handleCampaignFormSubmit}
              />
            </section>

            <section className={campaignPanelClass}>
              <h2 className={`${campaignTitleClass} mb-2`}>Zona de Perigo</h2>
              <p className="inter mb-4 text-sm text-gray-400">
                Ações aqui não podem ser desfeitas. Tenha certeza do que está fazendo.
              </p>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="inter flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-[#1A1625] px-4 py-3 font-bold text-red-400 transition-colors hover:border-red-400 hover:bg-red-950/30 hover:text-red-300"
              >
                <FiTrash2 /> Deletar Campanha
              </button>
            </section>
          </div>
        )}
      </main>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Deletar Campanha?"
      >
        <div className="space-y-4">
          <p className="inter text-gray-300">
            Você tem certeza que quer deletar a campanha{' '}
            <strong className="font-bold">{campaign?.name}</strong>? Esta ação é irreversível.
          </p>
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className={campaignSecondaryBtnClass}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDeleteCampaign}
              className="inter inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Sim, Deletar
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isCreatureModalOpen}
        onClose={() => setIsCreatureModalOpen(false)}
        title="Adicionar Criatura à Campanha"
      >
        <div className="w-full">
          <div className="border-b border-lilac/20">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
              <button
                type="button"
                onClick={() => setCreatureModalTab('my')}
                className={`whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition-colors ${
                  creatureModalTab === 'my'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-400 hover:border-lilac/30 hover:text-soft-white'
                }`}
              >
                Minhas Criaturas
              </button>
              <button
                type="button"
                onClick={() => setCreatureModalTab('favorites')}
                className={`whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition-colors ${
                  creatureModalTab === 'favorites'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-400 hover:border-lilac/30 hover:text-soft-white'
                }`}
              >
                Favoritadas
              </button>
            </nav>
          </div>

          <div className="mt-4 max-h-96 space-y-3 overflow-y-auto">
            {creatureModalTab === 'my' &&
              myCreatures.map((creature) => (
                <CreatureListItem
                  key={creature.id}
                  creature={creature}
                  onAdd={() => addCreatureToCampaign(creature.id!)}
                  campaignCreatureIds={campaign?.creatureIds || []}
                />
              ))}
            {creatureModalTab === 'favorites' &&
              favoritedCreatures.map((creature) => (
                <CreatureListItem
                  key={creature.id}
                  creature={creature}
                  onAdd={() => addCreatureToCampaign(creature.id!)}
                  campaignCreatureIds={campaign?.creatureIds || []}
                />
              ))}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isCreateNpcModalOpen}
        onClose={() => setIsCreateNpcModalOpen(false)}
        title="Criar Novo NPC"
      >
        <form onSubmit={handleCreateNpc} className="space-y-4">
          <div>
            <label htmlFor="npcName" className={campaignLabelClass}>
              Nome do NPC
            </label>
            <input
              id="npcName"
              type="text"
              value={newNpcName}
              onChange={(e) => setNewNpcName(e.target.value)}
              className={campaignInputClass}
              placeholder="Nome do personagem"
              required
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsCreateNpcModalOpen(false)}
              className={campaignSecondaryBtnClass}
            >
              Cancelar
            </button>
            <button type="submit" className={campaignPrimaryBtnClass}>
              Criar NPC
            </button>
          </div>
        </form>
      </Modal>

      {showAddNpcModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
          onClick={() => setShowAddNpcModal(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={`${campaignTitleClass} mb-4`}>Adicionar Personagem como NPC</h3>
            <p className="inter mb-6 text-sm text-gray-300">
              Selecione um dos seus personagens existentes para adicionar como NPC nesta campanha.
            </p>

            {getAvailableCharactersForNpc().length === 0 ? (
              <div className="py-6 text-center">
                <p className="inter mb-4 text-gray-400">
                  Você não tem personagens disponíveis para usar como NPCs.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreateNpcModalOpen(true)}
                  className={`${campaignPrimaryBtnClass} inline-flex`}
                >
                  <FiPlus /> Criar Novo Personagem
                </button>
              </div>
            ) : (
              <div className="mb-6 max-h-60 space-y-3 overflow-y-auto pr-2">
                {getAvailableCharactersForNpc().map((character) => (
                  <button
                    key={character.id}
                    type="button"
                    onClick={() => addCharacterAsNpc(character.id!)}
                    className="w-full rounded-lg border border-lilac/15 bg-[#1A1625] p-4 text-left transition-colors hover:border-gold hover:bg-[#1A1625]"
                  >
                    <div className="inter font-bold text-gold">{character.nome}</div>
                    <div className="inter text-sm text-gray-400">Nível {character.nivel}</div>
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                className={campaignSecondaryBtnClass}
                onClick={() => setShowAddNpcModal(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const CreatureListItem: React.FC<{
  creature: Creature;
  onAdd: () => void;
  campaignCreatureIds: string[];
}> = ({ creature, onAdd, campaignCreatureIds }) => {
  const isAdded = campaignCreatureIds.includes(creature.id!);

  return (
    <div className="flex items-center justify-between rounded-lg border border-lilac/15 bg-[#1A1625] p-3">
      <div>
        <p className="inter font-semibold text-gold">{creature.nome}</p>
        <p className="inter text-xs text-gray-400">Nível {creature.nivel}</p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        disabled={isAdded}
        className={`${campaignPrimaryBtnClass} px-3 py-1 text-sm disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500`}
      >
        {isAdded ? 'Adicionado' : 'Adicionar'}
      </button>
    </div>
  );
};
