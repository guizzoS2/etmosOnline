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
  FiSave,
  FiEye,
  FiEyeOff,
  FiDribbble
} from 'react-icons/fi';
import Modal from '../components/Modal';
import { creatureService } from '../services/firestore/creatureService';

interface PrivateRollResult {
  dice1: number;
  dice2: number;
  bonus: number;
  total: number;
  timestamp: string;
}

const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={`bg-[#1a1625] rounded-xl p-4 lg:p-6 border border-white/10 ${className}`}>
    <h3 className="text-lg lg:text-xl font-bold text-etmos-gold playfair-display mb-3 lg:mb-4">{title}</h3>
    <div className="space-y-3 lg:space-y-4">{children}</div>
  </div>
);


export default function NewCampaignManage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newStatus, setNewStatus] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [campaignDescription, setCampaignDescription] = useState('');

  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [campaignUsers, setCampaignUsers] = useState<{userId: string, userName: string, characterCount: number}[]>([]);

  const [gmCharacters, setGmCharacters] = useState<Character[]>([]);
  const [campaignNpcs, setCampaignNpcs] = useState<Character[]>([]);
  const [showAddNpcModal, setShowAddNpcModal] = useState(false);
  const [isCreateNpcModalOpen, setIsCreateNpcModalOpen] = useState(false);
  const [newNpcName, setNewNpcName] = useState('');
  
  const [diceBonus, setDiceBonus] = useState(0);
  const [isRollPublic, setIsRollPublic] = useState(false);
  const [lastRoll, setLastRoll] = useState<PrivateRollResult | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Creature-related state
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
          const npcCharacters = gmChars.filter(char => 
            campaignData.npcIds?.includes(char.id!)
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
    // Listen for all creatures for the modal
    const unsubscribe = creatureService.onAllCreaturesChange((creatures) => {
      setAllCreatures(creatures);
      setMyCreatures(creatures.filter(c => c.createdBy === user.id));
      setFavoritedCreatures(creatures.filter(c => c.favoritedBy.includes(user.id)));
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (campaign?.creatureIds && allCreatures.length > 0) {
      const creatures = allCreatures.filter(c => campaign.creatureIds!.includes(c.id!));
      setCampaignCreatures(creatures);
    } else {
      setCampaignCreatures([]);
    }
  }, [campaign?.creatureIds, allCreatures]);

  const handleSaveChanges = async () => {
    if (!campaignId) return;
    const updatedData = { name: campaignName, description: campaignDescription, status: newStatus as any };
    await campaignService.update(campaignId, updatedData);
    setCampaign(prev => prev ? { ...prev, ...updatedData } : null);
    alert('Campanha atualizada com sucesso!');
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
      timestamp: new Date().toLocaleTimeString()
    };
    
    setLastRoll(rollData);
    
    if (isRollPublic) {
      // Public roll - appears in chat for everyone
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
          attribute: 'Rolagem do Mestre'
        }
      });
    } else {
      // Private roll - only stored locally for GM, not sent to chat
      
    }
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    alert('Link de convite copiado!');
  };

  // const updateNextSession = async () => {
  //   if (!campaignId || !campaign) return;
  //   
  //   try {
  //     const sessionInfo = nextSessionDate && nextSessionTime 
  //       ? `\n\nPróxima sessão: ${nextSessionDate} às ${nextSessionTime}` 
  //       : '';
  //     
  //     const baseDescription = campaign.description.split('\n\nPróxima sessão:')[0];
  //     const newDescription = baseDescription + sessionInfo;
  //     
  //     await campaignService.update(campaignId, { description: newDescription });
  //     setCampaign(prev => prev ? { ...prev, description: newDescription } : null);
  //     setCampaignDescription(newDescription);
  //   } catch (error) {
  //     console.error('Error updating next session:', error);
  //   }
  // };

  const addCharacterAsNpc = async (characterId: string) => {
    if (!campaignId || !campaign) return;
    
    const currentNpcIds = campaign.npcIds || [];
    if (currentNpcIds.includes(characterId)) return;
    
    const updatedNpcIds = [...currentNpcIds, characterId];
    await campaignService.update(campaignId, { npcIds: updatedNpcIds });
    
    const updatedCampaign = await campaignService.getById(campaignId);
    setCampaign(updatedCampaign);
    
    const npcCharacters = gmCharacters.filter(char => updatedNpcIds.includes(char.id!));
    setCampaignNpcs(npcCharacters);
    setShowAddNpcModal(false);
  };

  const handleCreateNpc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newNpcName || !campaignId || !campaign) return;

    try {
      // Create the new character
      const newNpcId = await characterService.createDefault(user.id, newNpcName);
      
      // Add the character to the campaign's NPC list
      const currentNpcIds = campaign.npcIds || [];
      const updatedNpcIds = [...currentNpcIds, newNpcId];
      await campaignService.update(campaignId, { npcIds: updatedNpcIds });
      
      // Update local state
      const updatedCampaign = await campaignService.getById(campaignId);
      setCampaign(updatedCampaign);
      
      const npcCharacters = gmCharacters.filter(char => updatedNpcIds.includes(char.id!));
      // Add the newly created character to the local NPC list
      const newCharacter = await characterService.getById(newNpcId);
      if (newCharacter) {
        setCampaignNpcs([...npcCharacters, newCharacter]);
      }
      
      setIsCreateNpcModalOpen(false);
      setNewNpcName('');
      navigate(`/characters/${newNpcId}?redirect=campaign-manage&campaignId=${campaignId}`);
    } catch (error) {
      console.error("Failed to create NPC:", error);
      alert("Ocorreu um erro ao criar o NPC.");
    }
  };

  const removeCharacterAsNpc = async (characterId: string) => {
    if (!campaignId || !campaign) return;
    
    const currentNpcIds = campaign.npcIds || [];
    const updatedNpcIds = currentNpcIds.filter(id => id !== characterId);
    
    await campaignService.update(campaignId, { npcIds: updatedNpcIds });
    
    const updatedCampaign = await campaignService.getById(campaignId);
    setCampaign(updatedCampaign);
    
    const npcCharacters = gmCharacters.filter(char => updatedNpcIds.includes(char.id!));
    setCampaignNpcs(npcCharacters);
  };

  const getAvailableCharactersForNpc = () => {
    const currentNpcIds = campaign?.npcIds || [];
    return gmCharacters.filter(char => 
      !currentNpcIds.includes(char.id!) && 
      char.campaignId !== campaignId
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
    
    const updatedPlayerIds = campaign.playerIds.filter(playerId => playerId !== userId);
    await campaignService.update(campaignId, { playerIds: updatedPlayerIds });
    
    const userCharacters = campaignCharacters.filter(char => char.userId === userId);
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
    const userIds = [...new Set(characters.map(char => char.userId))];
    if (campaign?.gmId && !userIds.includes(campaign.gmId)) {
      userIds.push(campaign.gmId);
    }
    
    try {
      const userData = await userService.getByIds(userIds);
      
      const updatedUsers = userIds.map(userId => {
        const userCharacters = characters.filter(char => char.userId === userId);
        const user = userData[userId];
        return {
          userId,
          userName: user?.displayName || `Usuário ${userId.slice(-4)}`,
          characterCount: userCharacters.length
        };
      });
      
      setCampaignUsers(updatedUsers);
    } catch (error) {
      console.error('Error fetching user data:', error);
      const updatedUsers = userIds.map(userId => ({
        userId,
        userName: `Usuário ${userId.slice(-4)}`,
        characterCount: characters.filter(char => char.userId === userId).length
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
      console.error("Failed to delete campaign:", error);
      alert("Houve um erro ao deletar a campanha.");
    }
  };

  const addCreatureToCampaign = async (creatureId: string) => {
    if (!campaignId || !campaign) return;

    const currentCreatureIds = campaign.creatureIds || [];
    if (currentCreatureIds.includes(creatureId)) {
      alert("Esta criatura já foi adicionada.");
      return;
    }

    const updatedCreatureIds = [...currentCreatureIds, creatureId];
    await campaignService.update(campaignId, { creatureIds: updatedCreatureIds });

    setCampaign(prev => prev ? { ...prev, creatureIds: updatedCreatureIds } : null);
  };

  const removeCreatureFromCampaign = async (creatureId: string) => {
    if (!campaignId || !campaign) return;

    const currentCreatureIds = campaign.creatureIds || [];
    const updatedCreatureIds = currentCreatureIds.filter(id => id !== creatureId);

    await campaignService.update(campaignId, { creatureIds: updatedCreatureIds });
    setCampaign(prev => prev ? { ...prev, creatureIds: updatedCreatureIds } : null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-etmos-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-etmos-gold mx-auto mb-4"></div>
          <p className="text-etmos-gold">Carregando gerenciamento...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-etmos-dark text-white flex items-center justify-center">
        <div className="text-center p-4">
          <p className="text-red-400 text-xl mb-4">{error}</p>
          <Link to="/dashboard" className="text-etmos-gold hover:underline">
            Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }
  
  if (!isOwner) {
    return <Navigate to={`/campaigns/${campaignId}`} replace />;
  }

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
              <Link to={`/campaigns/${campaignId}`} className="text-white p-2 rounded-full hover:bg-white/10 transition-colors flex-shrink-0" title="Voltar para a Campanha">
                  <FiChevronLeft size={20} />
              </Link>
              <div className="min-w-0 flex-1">
                  <h1 className="text-lg sm:text-xl font-bold text-white truncate">Gerenciar Campanha</h1>
                  <p className="text-xs sm:text-sm text-gray-400 truncate hidden sm:block">{campaign?.name}</p>
              </div>
          </div>
          {/* Action buttons can be added here if needed */}
        </div>
      </nav>
      
      <main className="content-safe pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-6 sm:mb-10">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-etmos-gold playfair-display">Gerenciamento Avançado</h1>
            <p className="text-gray-400 mt-2 text-sm sm:text-base">Editando as configurações de "{campaign?.name}"</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6 lg:space-y-8">
              {/* Detailed Player Info */}
              <SectionCard title="Jogadores na Campanha">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
                  {campaignCharacters.map((character) => {
                    const handleCharacterClick = () => {
                      // Navigate to character sheet - GM can always view any character
                      navigate(`/characters/${character.id}`);
                    };

                    const handleRemoveClick = (e: React.MouseEvent) => {
                      e.stopPropagation();
                      if (confirm(`Remover ${character.nome} da campanha?`)) {
                        removeCharacterFromCampaign(character.id!);
                      }
                    };

                    return (
                      <div 
                        key={character.id} 
                        onClick={handleCharacterClick}
                        className="bg-[#231F32]/70 rounded-lg p-3 lg:p-4 border border-white/10 relative group cursor-pointer hover:bg-[#2A2437] hover:border-gold/30 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-etmos-gold text-sm lg:text-base">{character.nome}</h4>
                          <div className="flex items-center gap-1">
                            <div className="p-1 lg:p-2 text-gray-400 group-hover:text-white transition rounded-full opacity-100 lg:opacity-0 lg:group-hover:opacity-100" title="Abrir ficha">
                              <FiExternalLink size={14} />
                            </div>
                            <button onClick={handleRemoveClick} className="p-1 lg:p-2 text-red-500 hover:text-red-400 transition rounded-full hover:bg-red-500/10 opacity-100 lg:opacity-0 lg:group-hover:opacity-100" title="Remover personagem">
                              <FiUserMinus size={14} />
                            </button>
                          </div>
                        </div>
                        {/* Simplified Stats */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3">
                          <div><span className="text-gray-400">Nível:</span> {character.nivel}</div>
                          <div><span className="text-gray-400">Idade:</span> {character.idade}</div>
                          <div className="flex items-center gap-2"><FiHeart className="text-red-400" size={14} /> {character.ferimentos.current}/{character.ferimentos.max}</div>
                          <div className="flex items-center gap-2"><FiZap className="text-yellow-400" size={14} /> {character.fadiga.current}/{character.fadiga.max}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 p-2 bg-black/20 rounded-md">
                          <div className="text-center"><div className="text-xs text-red-400/80">Alma</div><div className="font-bold">{character.atributos.alma}</div></div>
                          <div className="text-center"><div className="text-xs text-yellow-400/80">Corpo</div><div className="font-bold">{character.atributos.corpo}</div></div>
                          <div className="text-center"><div className="text-xs text-blue-400/80">Mente</div><div className="font-bold">{character.atributos.mente}</div></div>
                        </div>
                      </div>
                    );
                  })}
                  {campaignCharacters.length === 0 && <p className="text-gray-400 col-span-full">Nenhum jogador nesta campanha.</p>}
                </div>
              </SectionCard>

              {/* NPC Management */}
              <SectionCard title="Gerenciar NPCs">
                 <div className="flex flex-col sm:flex-row sm:justify-end gap-2 mb-4">
                   <button onClick={() => setShowAddNpcModal(true)} className="px-3 lg:px-4 py-2 rounded-md bg-white/5 text-white font-semibold hover:bg-white/10 flex items-center justify-center gap-2 text-sm"><FiPlus /> Adicionar Existente</button>
                   <button onClick={() => setIsCreateNpcModalOpen(true)} className="px-3 lg:px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] flex items-center justify-center gap-2 text-sm"><FiPlus /> Criar Novo NPC</button>
                 </div>
                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
                    {campaignNpcs.map((npc) => {
                      const handleNpcClick = () => {
                        navigate(`/characters/${npc.id}?campaignId=${campaignId}`);
                      };

                      const handleRemoveClick = (e: React.MouseEvent) => {
                        e.stopPropagation();
                        removeCharacterAsNpc(npc.id!);
                      };

                      return (
                        <div 
                          key={npc.id} 
                          onClick={handleNpcClick}
                          className="bg-[#231F32]/70 rounded-lg p-3 lg:p-4 border border-white/10 relative group cursor-pointer hover:bg-[#2A2437] hover:border-gold/30 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <h4 className="font-bold text-etmos-gold text-sm lg:text-base">{npc.nome}</h4>
                            <div className="flex items-center gap-1">
                              <div className="p-1 lg:p-2 text-gray-400 group-hover:text-white transition rounded-full opacity-100 lg:opacity-0 lg:group-hover:opacity-100" title="Abrir ficha">
                                <FiExternalLink size={14} />
                              </div>
                              <button onClick={handleRemoveClick} className="p-1 lg:p-2 text-red-500 hover:text-red-400 transition rounded-full hover:bg-red-500/10 opacity-100 lg:opacity-0 lg:group-hover:opacity-100" title="Remover NPC">
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          </div>
                          {/* Simplified Stats */}
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3">
                            <div><span className="text-gray-400">Nível:</span> {npc.nivel}</div>
                            <div><span className="text-gray-400">Idade:</span> {npc.idade}</div>
                            <div className="flex items-center gap-2"><FiHeart className="text-red-400" size={14} /> {npc.ferimentos.current}/{npc.ferimentos.max}</div>
                            <div className="flex items-center gap-2"><FiZap className="text-yellow-400" size={14} /> {npc.fadiga.current}/{npc.fadiga.max}</div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 p-2 bg-black/20 rounded-md">
                            <div className="text-center"><div className="text-xs text-red-400/80">Alma</div><div className="font-bold">{npc.atributos.alma}</div></div>
                            <div className="text-center"><div className="text-xs text-yellow-400/80">Corpo</div><div className="font-bold">{npc.atributos.corpo}</div></div>
                            <div className="text-center"><div className="text-xs text-blue-400/80">Mente</div><div className="font-bold">{npc.atributos.mente}</div></div>
                          </div>
                        </div>
                      );
                    })}
                    {campaignNpcs.length === 0 && <p className="text-gray-400 col-span-full">Nenhum NPC adicionado.</p>}
                 </div>
              </SectionCard>
              
              {/* Creature Management */}
              <SectionCard title="Gerenciar Criaturas">
                 <div className="flex flex-col sm:flex-row sm:justify-end gap-2 mb-4">
                   <button onClick={() => setIsCreatureModalOpen(true)} className="px-3 lg:px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] flex items-center justify-center gap-2 text-sm"><FiPlus /> Adicionar Criatura</button>
                 </div>
                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
                    {campaignCreatures.map((creature) => {
                      const handleCreatureClick = () => {
                        navigate(`/campaigns/${campaignId}/creatures/${creature.id}`);
                      };

                      const handleRemoveClick = (e: React.MouseEvent) => {
                        e.stopPropagation();
                        removeCreatureFromCampaign(creature.id!);
                      };

                      return (
                        <div 
                          key={creature.id} 
                          onClick={handleCreatureClick}
                          className="bg-[#231F32]/70 rounded-lg p-3 lg:p-4 border border-white/10 relative group cursor-pointer hover:bg-[#2A2437] hover:border-gold/30 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-etmos-gold text-sm lg:text-base">{creature.nome}</h4>
                            <div className="flex items-center gap-1">
                              <div className="p-1 lg:p-2 text-gray-400 group-hover:text-white transition rounded-full opacity-100 lg:opacity-0 lg:group-hover:opacity-100" title="Abrir ficha">
                                <FiExternalLink size={14} />
                              </div>
                              <button onClick={handleRemoveClick} className="p-1 lg:p-2 text-red-500 hover:text-red-400 transition rounded-full hover:bg-red-500/10 opacity-100 lg:opacity-0 lg:group-hover:opacity-100" title="Remover Criatura">
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="text-xs text-gray-400">Nível {creature.nivel} • {creature.complexidade}</div>
                        </div>
                      );
                    })}
                    {campaignCreatures.length === 0 && <p className="text-gray-400 col-span-full">Nenhuma criatura adicionada.</p>}
                 </div>
              </SectionCard>

              {/* User Management */}
              <SectionCard title="Gerenciar Usuários">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {campaignUsers.map((u) => (
                    <div key={u.userId} className="flex justify-between items-center bg-[#231F32]/70 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center gap-3">
                        <FiUser className="text-etmos-gold"/>
                        <div>
                          <p className="font-semibold">{u.userName} {u.userId === campaign?.gmId && <span className="text-xs bg-etmos-gold text-black px-1.5 py-0.5 rounded-full ml-1">GM</span>}</p>
                          <p className="text-xs text-gray-400">{u.characterCount} personagem(s)</p>
                        </div>
                      </div>
                      {u.userId !== campaign?.gmId && (
                        <button onClick={() => {if(confirm('Remover este usuário e todos os seus personagens?')) removeUserFromCampaign(u.userId)}} className="p-2 text-red-500 hover:text-red-400 transition rounded-full hover:bg-red-500/10" title="Remover usuário"><FiUserMinus size={14} /></button>
                      )}
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6 lg:space-y-8">
              {/* General Settings */}
              <SectionCard title="Configurações Gerais">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Nome da Campanha</label>
                  <input type="text" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className="w-full p-2 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:border-etmos-gold focus:ring-0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Descrição</label>
                  <textarea value={campaignDescription} onChange={(e) => setCampaignDescription(e.target.value)} rows={5} className="w-full p-2 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:border-etmos-gold focus:ring-0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as any)} className="w-full p-2 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:border-etmos-gold focus:ring-0">
                    <option value="planning">Planejamento</option>
                    <option value="active">Ativa</option>
                    <option value="completed">Concluída</option>
                    <option value="paused">Pausada</option>
                  </select>
                </div>
                <button onClick={handleSaveChanges} className="w-full px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] flex items-center justify-center gap-2">
                  <FiSave /> Salvar Alterações
                </button>
              </SectionCard>
              
              {/* Invite Link */}
              <SectionCard title="Convidar Jogadores">
                <p className="text-sm text-gray-400 -mt-2 mb-2">Compartilhe este link para que outros jogadores possam ver a campanha.</p>
                <div className="flex gap-2">
                  <input type="text" readOnly value={inviteLink} className="w-full p-2 rounded-md bg-[#231F32] text-gray-400 border border-white/10" />
                  <button onClick={copyInviteLink} className="p-3 rounded-md bg-white/10 text-white font-semibold hover:bg-white/20 flex items-center gap-2"><FiCopy /></button>
                </div>
              </SectionCard>

              {/* Dice Roller */}
              <SectionCard title="Rolagem de Dados">
                <div className="flex flex-col space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold">Bônus</label>
                    <input
                      type="number"
                      value={diceBonus}
                      onChange={(e) => setDiceBonus(parseInt(e.target.value) || 0)}
                      className="w-24 p-2 rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="font-semibold">Visibilidade</label>
                    <button onClick={() => setIsRollPublic(!isRollPublic)} className="flex items-center gap-2 text-sm px-3 py-2 rounded-md bg-white/10 hover:bg-white/20">
                       {isRollPublic ? <FiEye/> : <FiEyeOff/>}
                       <span>{isRollPublic ? 'Pública' : 'Privada'}</span>
                    </button>
                  </div>
                  <button
                    onClick={rollDice}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#8A63D2] text-white font-bold hover:bg-[#7B58BC] transition"
                  >
                    <FiDribbble /> Rolar 2d6 + Bônus
                  </button>
                   {lastRoll && (
                    <div className="text-center p-4 bg-black/20 rounded-lg">
                      <p className="text-sm text-gray-400">Última rolagem ({lastRoll.timestamp})</p>
                      <p className="text-2xl font-bold text-gold">
                        {lastRoll.total}
                        <span className="text-base font-normal text-gray-300"> ({lastRoll.dice1} + {lastRoll.dice2} + {lastRoll.bonus})</span>
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>
              
              {/* Danger Zone */}
              <SectionCard title="Zona de Perigo">
                <p className="text-sm text-gray-400">Ações aqui não podem ser desfeitas. Tenha certeza do que está fazendo.</p>
                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-red-900/50 text-red-300 font-bold hover:bg-red-900/80 transition"
                >
                  <FiTrash2 /> Deletar Campanha
                </button>
              </SectionCard>
            </div>
          </div>
        </div>
      </main>

      <Modal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Deletar Campanha?"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Você tem certeza que quer deletar a campanha <strong className="font-bold">{campaign?.name}</strong>? 
            Esta ação é irreversível.
          </p>
          <div className="flex justify-end gap-4 pt-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20"
            >
              Cancelar
            </button>
            <button
              onClick={handleDeleteCampaign}
              className="px-4 py-2 rounded-md bg-red-600 text-white font-bold hover:bg-red-700"
            >
              Sim, Deletar
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Creature Modal */}
      <Modal
        isOpen={isCreatureModalOpen}
        onClose={() => setIsCreatureModalOpen(false)}
        title="Adicionar Criatura à Campanha"
      >
        <div className="w-full">
          <div className="border-b border-white/10">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
              <button
                onClick={() => setCreatureModalTab('my')}
                className={`${
                  creatureModalTab === 'my'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-300'
                } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
              >
                Minhas Criaturas
              </button>
              <button
                onClick={() => setCreatureModalTab('favorites')}
                className={`${
                  creatureModalTab === 'favorites'
                    ? 'border-gold text-gold'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-300'
                } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
              >
                Favoritadas
              </button>
            </nav>
          </div>

          <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
            {creatureModalTab === 'my' && myCreatures.map(creature => (
              <CreatureListItem key={creature.id} creature={creature} onAdd={() => addCreatureToCampaign(creature.id!)} campaignCreatureIds={campaign?.creatureIds || []} />
            ))}
            {creatureModalTab === 'favorites' && favoritedCreatures.map(creature => (
              <CreatureListItem key={creature.id} creature={creature} onAdd={() => addCreatureToCampaign(creature.id!)} campaignCreatureIds={campaign?.creatureIds || []} />
            ))}
          </div>
        </div>
      </Modal>

      {/* Create NPC Modal */}
      <Modal
        isOpen={isCreateNpcModalOpen}
        onClose={() => setIsCreateNpcModalOpen(false)}
        title="Criar Novo NPC"
      >
        <form onSubmit={handleCreateNpc} className="space-y-4">
          <div>
            <label htmlFor="npcName" className="block text-sm font-medium text-gray-300 mb-2">Nome do NPC</label>
            <input
              id="npcName"
              type="text"
              value={newNpcName}
              onChange={(e) => setNewNpcName(e.target.value)}
              className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
              placeholder="Nome do personagem"
              required
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={() => setIsCreateNpcModalOpen(false)} className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC]">
              Criar NPC
            </button>
          </div>
        </form>
      </Modal>

      {showAddNpcModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowAddNpcModal(false)}>
            <div className="bg-[#1A1625] rounded-xl p-6 w-full max-w-lg shadow-lg border border-white/10 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-etmos-gold playfair-display mb-4">Adicionar Personagem como NPC</h3>
              <p className="text-gray-300 mb-6 text-sm">Selecione um dos seus personagens existentes para adicionar como NPC nesta campanha.</p>
              
              {getAvailableCharactersForNpc().length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-gray-400 mb-4">Você não tem personagens disponíveis para usar como NPCs.</p>
                  <button onClick={() => setIsCreateNpcModalOpen(true)} className="px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] flex items-center gap-2 text-sm"><FiPlus /> Criar Novo Personagem</button>
                </div>
              ) : (
                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2">
                  {getAvailableCharactersForNpc().map((character) => (
                    <button key={character.id} onClick={() => addCharacterAsNpc(character.id!)} className="w-full p-4 bg-[#231F32]/70 rounded-lg border border-white/10 hover:border-etmos-gold hover:bg-[#231F32] transition text-left">
                      <div className="font-bold text-etmos-gold">{character.nome}</div>
                      <div className="text-sm text-gray-400">Nível {character.nivel}</div>
                    </button>
                  ))}
                </div>
              )}
              
              <div className="flex justify-end">
                <button className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition" onClick={() => setShowAddNpcModal(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

const CreatureListItem: React.FC<{ creature: Creature, onAdd: () => void, campaignCreatureIds: string[] }> = ({ creature, onAdd, campaignCreatureIds }) => {
  const isAdded = campaignCreatureIds.includes(creature.id!);

  return (
    <div className="flex justify-between items-center bg-[#231F32]/70 p-3 rounded-lg border border-white/10">
      <div>
        <p className="font-semibold text-gold">{creature.nome}</p>
        <p className="text-xs text-gray-400">Nível {creature.nivel}</p>
      </div>
      <button
        onClick={onAdd}
        disabled={isAdded}
        className="px-3 py-1 text-sm rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC] disabled:bg-gray-600 disabled:cursor-not-allowed"
      >
        {isAdded ? 'Adicionado' : 'Adicionar'}
      </button>
    </div>
  );
}; 