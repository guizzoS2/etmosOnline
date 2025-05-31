import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, userService, chatService, type Campaign, type Character, type ChatMessage } from '../services/firestore';
import MagicCardsDrawer from '../components/MagicCardsDrawer';
import { 
  FiUser, 
  FiHeart,
  FiZap,
  FiTarget,
  FiPlus,
  FiCopy,
  FiEdit3,
  FiArrowLeft,
  FiMessageCircle,
  FiStar,
  FiSend,
  FiEye,
  FiExternalLink,
  FiTrash2,
  FiUserMinus
} from 'react-icons/fi';

interface PrivateRollResult {
  dice1: number;
  dice2: number;
  bonus: number;
  total: number;
  timestamp: string;
}

export default function CampaignOwner() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<'chat' | 'cards' | null>('chat');
  
  // Campaign management
  const [editingCampaignStatus, setEditingCampaignStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [nextSessionDate, setNextSessionDate] = useState('');
  const [nextSessionTime, setNextSessionTime] = useState('');
  
  // Characters
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  
  // User Management
  const [campaignUsers, setCampaignUsers] = useState<{userId: string, userName: string, characterCount: number}[]>([]);
  
  // NPC Management  
  const [gmCharacters, setGmCharacters] = useState<Character[]>([]);
  const [campaignNpcs, setCampaignNpcs] = useState<Character[]>([]);
  const [showAddNpcModal, setShowAddNpcModal] = useState(false);
  
  // Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Chat auto-scroll ref
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);
  
  // Dice Rolling
  const [diceType, setDiceType] = useState('2d6');
  const [diceAmount, setDiceAmount] = useState(1);
  const [diceBonus, setDiceBonus] = useState(0);
  const [isPrivateRoll, setIsPrivateRoll] = useState(false);
  const [privateRollResult, setPrivateRollResult] = useState<PrivateRollResult | null>(null);
  
  // Magic Cards
  const [selectedCards, setSelectedCards] = useState(new Set<string>());
  const [cardSource, setCardSource] = useState<'character' | 'gm'>('gm');
  
  // Computed values
  const isOwner = campaign?.gmId === user?.id;
  const inviteLink = `${window.location.origin}/campaigns/${id}`;

  // Auto-scroll chat to bottom when messages change
  useEffect(() => {
    chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Load campaign data
  useEffect(() => {
    if (!id || !user) return;

    const loadCampaign = async () => {
      try {
        setLoading(true);
        const campaignData = await campaignService.getById(id);
        
        if (!campaignData) {
          setError('Campanha não encontrada');
          return;
        }

        if (campaignData.gmId !== user.id) {
          setError('Você não tem permissão para gerenciar esta campanha');
          return;
        }

        setCampaign(campaignData);
        
        // Load campaign characters (players)
        const characters = await characterService.getByCampaignId(id);
        setCampaignCharacters(characters);
        
        // Update campaign users info
        await updateCampaignUsers(characters);
        
        // Load GM's characters
        const gmChars = await characterService.getByUserId(user.id);
        setGmCharacters(gmChars);
        
        // Load NPCs (GM's characters that are marked as NPCs in this campaign)
        if (campaignData.npcIds) {
          const npcCharacters = gmChars.filter(char => 
            campaignData.npcIds?.includes(char.id!)
          );
          setCampaignNpcs(npcCharacters);
        }
        
        // Clean up old chat messages
        await chatService.cleanupOldMessages();
        
      } catch (err) {
        console.error('Error loading campaign:', err);
        setError('Erro ao carregar campanha');
      } finally {
        setLoading(false);
      }
    };

    loadCampaign();

    // Set up real-time chat listener
    const unsubscribeChat = chatService.onChatMessages(id, user.id, true, (messages) => {
      setChatMessages(messages);
    });

    return () => {
      unsubscribeChat();
    };
  }, [id, user]);

  // Redirect if not owner
  if (!loading && !isOwner) {
    return <Navigate to={`/campaigns/${id}`} replace />;
  }

  // Send chat message
  const sendMessage = async () => {
    if (!newMessage.trim() || !id) return;
    
    try {
      await chatService.sendMessage(id, {
        userId: user!.id,
        userName: user!.displayName || 'Mestre',
        message: newMessage.trim(),
        type: 'message'
      });
      
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Roll dice
  const rollDice = async () => {
    if (!id) return;
    
    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + diceBonus;
    
    const diceResult = {
      dice1,
      dice2,
      bonus: diceBonus,
      total,
      attribute: 'Personalizado'
    };
    
    if (!isPrivateRoll) {
      try {
        await chatService.sendMessage(id, {
          userId: user!.id,
          userName: user!.displayName || 'Mestre',
          message: `Rolou ${diceType} + ${diceBonus}`,
          type: 'dice',
          diceResult
        });
      } catch (error) {
        console.error('Error sending dice roll:', error);
      }
    } else {
      // Show private roll in modal instead of alert
      setPrivateRollResult({
        dice1,
        dice2,
        bonus: diceBonus,
        total,
        timestamp: new Date().toLocaleTimeString()
      });
    }
  };

  // Copy invite link
  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    alert('Link de convite copiado!');
  };

  // Campaign status management
  const updateCampaignStatus = async () => {
    if (!id || !newStatus.trim()) return;
    
    try {
      const validStatus = newStatus.trim() as 'planning' | 'active' | 'completed';
      if (!['planning', 'active', 'completed'].includes(validStatus)) {
        return;
      }
      
      await campaignService.update(id, { status: validStatus });
      setCampaign(prev => prev ? { ...prev, status: validStatus } : null);
      setEditingCampaignStatus(false);
      setNewStatus('');
    } catch (error) {
      console.error('Error updating campaign status:', error);
    }
  };

  // Update next session scheduling (store in description for now)
  const updateNextSession = async () => {
    if (!id || !campaign) return;
    
    try {
      const sessionInfo = nextSessionDate && nextSessionTime 
        ? `\n\nPróxima sessão: ${nextSessionDate} às ${nextSessionTime}` 
        : '';
      
      // Update description to include session info
      const baseDescription = campaign.description.split('\n\nPróxima sessão:')[0];
      const newDescription = baseDescription + sessionInfo;
      
      await campaignService.update(id, { description: newDescription });
      setCampaign(prev => prev ? { ...prev, description: newDescription } : null);
    } catch (error) {
      console.error('Error updating next session:', error);
    }
  };

  // NPC management functions
  const addCharacterAsNpc = async (characterId: string) => {
    if (!id || !campaign) return;
    
    try {
      const currentNpcIds = campaign.npcIds || [];
      if (currentNpcIds.includes(characterId)) return; // Already an NPC
      
      const updatedNpcIds = [...currentNpcIds, characterId];
      await campaignService.update(id, { npcIds: updatedNpcIds });
      
      // Refresh campaign data
      const updatedCampaign = await campaignService.getById(id);
      setCampaign(updatedCampaign);
      
      // Update NPCs list
      const npcCharacters = gmCharacters.filter(char => 
        updatedNpcIds.includes(char.id!)
      );
      setCampaignNpcs(npcCharacters);
      
      setShowAddNpcModal(false);
    } catch (error) {
      console.error('Error adding character as NPC:', error);
    }
  };

  const removeCharacterAsNpc = async (characterId: string) => {
    if (!id || !campaign) return;
    
    try {
      const currentNpcIds = campaign.npcIds || [];
      const updatedNpcIds = currentNpcIds.filter(id => id !== characterId);
      
      await campaignService.update(id, { npcIds: updatedNpcIds });
      
      // Refresh campaign data
      const updatedCampaign = await campaignService.getById(id);
      setCampaign(updatedCampaign);
      
      // Update NPCs list
      const npcCharacters = gmCharacters.filter(char => 
        updatedNpcIds.includes(char.id!)
      );
      setCampaignNpcs(npcCharacters);
    } catch (error) {
      console.error('Error removing character as NPC:', error);
    }
  };

  // Get GM characters that are not already NPCs in this campaign
  const getAvailableCharactersForNpc = () => {
    const currentNpcIds = campaign?.npcIds || [];
    return gmCharacters.filter(char => 
      !currentNpcIds.includes(char.id!) && 
      char.campaignId !== id // Not already a player in this campaign
    );
  };

  // Magic cards functions
  const toggleCard = (cardId: string) => {
    const newSelected = new Set(selectedCards);
    if (newSelected.has(cardId)) {
      newSelected.delete(cardId);
    } else {
      newSelected.add(cardId);
    }
    setSelectedCards(newSelected);
  };

  // Cast spell function
  const castSpell = async (spell: any) => {
    if (!id) return;
    
    try {
      await chatService.sendMessage(id, {
        userId: user!.id,
        userName: 'Sistema',
        message: `⚡ Magia conjurada: ${spell.name}`,
        type: 'message'
      });
    } catch (error) {
      console.error('Error sending spell cast message:', error);
    }
  };

  // Remove character from campaign (owner only)
  const removeCharacterFromCampaign = async (characterId: string) => {
    if (!characterId || !id) return;
    
    try {
      console.log('🔄 Owner removing character from campaign:', characterId);
      
      // Update character to remove campaign ID
      await characterService.update(characterId, { campaignId: null as any });
      
      // Refresh campaign characters
      const characters = await characterService.getByCampaignId(id);
      setCampaignCharacters(characters);
      
      // Update campaign users info
      await updateCampaignUsers(characters);
      
      console.log('✅ Character removal completed by owner');
      
    } catch (error) {
      console.error('❌ Error removing character:', error);
    }
  };

  // Remove user from campaign (owner only)
  const removeUserFromCampaign = async (userId: string) => {
    if (!userId || !id || !campaign) return;
    
    try {
      console.log('🔄 Owner removing user from campaign:', userId);
      
      // Remove user from campaign playerIds
      const updatedPlayerIds = campaign.playerIds.filter(playerId => playerId !== userId);
      await campaignService.update(id, { playerIds: updatedPlayerIds });
      
      // Remove all characters from this user from the campaign
      const userCharacters = campaignCharacters.filter(char => char.userId === userId);
      for (const character of userCharacters) {
        await characterService.update(character.id!, { campaignId: null as any });
      }
      
      // Refresh campaign data
      const updatedCampaign = await campaignService.getById(id);
      setCampaign(updatedCampaign);
      
      const characters = await characterService.getByCampaignId(id);
      setCampaignCharacters(characters);
      
      // Update campaign users info
      await updateCampaignUsers(characters);
      
      console.log('✅ User removal completed by owner');
      
    } catch (error) {
      console.error('❌ Error removing user:', error);
    }
  };

  // Update campaign users info
  const updateCampaignUsers = async (characters: Character[]) => {
    const userIds = [...new Set(characters.map(char => char.userId))];
    
    try {
      // Fetch user data from Firebase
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
      // Fallback to simple display
      const updatedUsers = userIds.map(userId => {
        const userCharacters = characters.filter(char => char.userId === userId);
        return {
          userId,
          userName: `Usuário ${userId.slice(-4)}`,
          characterCount: userCharacters.length
        };
      });
      setCampaignUsers(updatedUsers);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-etmos-gold mx-auto mb-4"></div>
          <p className="text-etmos-gold">Carregando painel do mestre...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">{error}</p>
          <Link to="/dashboard" className="text-etmos-gold hover:underline">
            Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white font-sans">
      {/* Header */}
      <header className="fixed w-full z-20 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
          <div className="flex items-center gap-8">
            <div className="text-2xl font-serif font-bold text-etmos-gold tracking-wide">Etmos RPG</div>
            <Link to="/" className="text-etmos-gold font-semibold hover:underline text-lg">Home</Link>
            <Link to="/dashboard" className="text-etmos-gold font-semibold hover:underline text-lg">Dash</Link>
          </div>
          
          {/* Session Name and Back Button */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-etmos-gold">{campaign?.name}</span>
              <button
                onClick={() => navigate(`/campaigns/${id}`)}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
                title="Voltar para Sessão"
              >
                <FiArrowLeft size={16} />
              </button>
            </div>
            
            <nav className="flex gap-4 items-center">
              <Link to="/profile" className="flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition">
                <FiUser size={28} />
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="pt-20 min-h-screen">
        {/* Main Content */}
        <div className={`transition-all duration-300 ${activeDrawer ? 'mr-[400px]' : ''}`}>
          <div className="max-w-7xl mx-auto px-6 py-8">
            
            {/* Campaign Title and Navigation */}
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold text-etmos-gold font-serif">{campaign?.name}</h1>
              <button
                onClick={() => navigate(`/campaigns/${id}`)}
                className="flex items-center gap-2 px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
              >
                <FiArrowLeft size={16} />
                Voltar para Sessão
              </button>
            </div>

            {/* Detailed Player Info */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Informações Detalhadas dos Jogadores</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaignCharacters.map((character) => (
                  <div key={character.id} className="bg-etmos-purple/80 rounded-xl p-4 border border-etmos-gold/40 relative">
                    {/* Remove Character Button - Owner only */}
                    <button
                      onClick={() => {
                        if (confirm(`Tem certeza que deseja remover ${character.nome} da campanha?`)) {
                          removeCharacterFromCampaign(character.id!);
                        }
                      }}
                      className="absolute top-3 right-3 p-1 text-red-400 hover:text-red-300 transition"
                      title="Remover personagem da campanha"
                    >
                      <FiUserMinus size={16} />
                    </button>
                    
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-etmos-gold text-lg">{character.nome}</h3>
                      <div className="flex gap-2 mr-8">
                        <Link 
                          to={`/characters/${character.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-etmos-gold hover:text-white transition"
                          title="Abrir ficha do jogador"
                        >
                          <FiExternalLink size={16} />
                        </Link>
                      </div>
                    </div>

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                      <div>
                        <span className="text-gray-400">Nível:</span> {character.nivel}
                      </div>
                      <div>
                        <span className="text-gray-400">Ano:</span> {character.anoEscolar}º
                      </div>
                      <div>
                        <span className="text-gray-400">Idade:</span> {character.idade} anos
                      </div>
                      <div>
                        <span className="text-gray-400">Dados de Empenho:</span> {character.dadosEmpenho}
                      </div>
                    </div>

                    {/* Health and Stress */}
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div className="flex items-center gap-2">
                        <FiHeart className="text-red-400" size={16} />
                        <span className="text-sm">
                          Ferimentos: <span className="font-bold text-white">{character.ferimentos.current}/{character.ferimentos.max}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiZap className="text-yellow-400" size={16} />
                        <span className="text-sm">
                          Estresse: <span className="font-bold text-white">{character.fadiga.current}/{character.fadiga.max}</span>
                        </span>
                      </div>
                    </div>

                    {/* Attributes */}
                    <div className="grid grid-cols-3 gap-2 mb-3 p-2 bg-etmos-dark/40 rounded-lg">
                      <div className="text-center">
                        <div className="text-xs text-red-400 font-bold">Alma</div>
                        <div className="text-lg font-bold text-white">{character.atributos.alma}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-yellow-400 font-bold">Corpo</div>
                        <div className="text-lg font-bold text-white">{character.atributos.corpo}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-blue-400 font-bold">Mente</div>
                        <div className="text-lg font-bold text-white">{character.atributos.mente}</div>
                      </div>
                    </div>

                    {/* Selected Cards Count */}
                    {character.selectedCards?.length > 0 && (
                      <div className="mb-3">
                        <div className="text-sm font-bold text-etmos-gold mb-1">
                          Partículas Mágicas ({character.selectedCards.length})
                        </div>
                        <div className="text-xs text-gray-400">
                          {character.selectedCards.length} partículas dominadas
                        </div>
                      </div>
                    )}

                    {/* Concept Preview */}
                    {character.conceito?.basicos && (
                      <div className="space-y-1 text-sm text-gray-300">
                        <div><span className="text-etmos-gold">Conceito:</span> {character.conceito.basicos.slice(0, 60)}{character.conceito.basicos.length > 60 ? '...' : ''}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* User Management */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Gerenciar Usuários</h2>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {campaignUsers.map((user) => (
                    <div key={user.userId} className="bg-etmos-dark/40 rounded-lg p-4 border border-etmos-gold/40 relative">
                      {/* Remove User Button - Owner only (cannot remove self) */}
                      {user.userId !== campaign?.gmId && (
                        <button
                          onClick={() => {
                            if (confirm(`Tem certeza que deseja remover este usuário e todos os seus personagens da campanha?`)) {
                              removeUserFromCampaign(user.userId);
                            }
                          }}
                          className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-300 transition"
                          title="Remover usuário da campanha"
                        >
                          <FiUserMinus size={14} />
                        </button>
                      )}
                      
                      <div className="flex items-center gap-2 mb-2">
                        <FiUser className="text-etmos-gold" size={16} />
                        <span className="font-bold text-etmos-gold">{user.userName}</span>
                        {user.userId === campaign?.gmId && (
                          <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                            GM
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-300">
                        {user.characterCount} personagem{user.characterCount !== 1 ? 's' : ''}
                      </div>
                    </div>
                  ))}
                  
                  {campaignUsers.length === 0 && (
                    <div className="col-span-3 text-center text-gray-400 py-4">
                      Nenhum usuário na campanha
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Campaign Management */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Gerenciar Campanha</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Campaign Status */}
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4">Status da Campanha</h3>
                  {editingCampaignStatus ? (
                    <div className="space-y-3">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40"
                      >
                        <option value="">Selecione um status</option>
                        <option value="planning">Planejamento</option>
                        <option value="active">Ativa</option>
                        <option value="completed">Concluída</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          onClick={updateCampaignStatus}
                          className="px-3 py-1 bg-etmos-gold text-etmos-dark rounded font-bold text-sm hover:bg-opacity-90 transition"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => {
                            setEditingCampaignStatus(false);
                            setNewStatus('');
                          }}
                          className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700 transition"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-lg">
                        {campaign?.status === 'planning' && '📋 Planejamento'}
                        {campaign?.status === 'active' && '🎮 Ativa'}
                        {campaign?.status === 'completed' && '✅ Concluída'}
                      </span>
                      <button
                        onClick={() => {
                          setEditingCampaignStatus(true);
                          setNewStatus(campaign?.status || '');
                        }}
                        className="px-3 py-1 bg-etmos-gold text-etmos-dark rounded font-bold text-sm hover:bg-opacity-90 transition"
                      >
                        <FiEdit3 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Next Session Scheduling */}
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4">Próxima Sessão</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-bold text-etmos-gold mb-1">Data</label>
                      <input
                        type="date"
                        value={nextSessionDate}
                        onChange={(e) => setNextSessionDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-etmos-gold mb-1">Horário</label>
                      <input
                        type="time"
                        value={nextSessionTime}
                        onChange={(e) => setNextSessionTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40"
                      />
                    </div>
                    <button
                      onClick={updateNextSession}
                      className="w-full px-3 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
                    >
                      Agendar Sessão
                    </button>
                  </div>
                  {campaign?.description.includes('Próxima sessão:') && (
                    <div className="mt-3 p-3 bg-etmos-dark/40 rounded-lg">
                      <p className="text-sm text-gray-300">
                        {campaign.description.split('Próxima sessão:')[1]?.trim()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Dice Roller */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Rolagem de Dados</h2>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Dice Configuration */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Configuração</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-etmos-gold mb-2">Tipo de Dado</label>
                        <select
                          value={diceType}
                          onChange={(e) => setDiceType(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:border-etmos-gold transition"
                        >
                          <option value="2d6">2d6</option>
                          <option value="1d6">1d6</option>
                          <option value="1d20">1d20</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-etmos-gold mb-2">Quantidade</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={diceAmount}
                          onChange={(e) => setDiceAmount(parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:border-etmos-gold transition"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-etmos-gold mb-2">Modificador</label>
                        <input
                          type="number"
                          value={diceBonus}
                          onChange={(e) => setDiceBonus(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:border-etmos-gold transition"
                          placeholder="±0"
                        />
                      </div>
                    </div>
                    
                    {/* Private Roll Option */}
                    <div className="mt-4 flex items-center gap-3 p-3 bg-etmos-dark/40 rounded-lg">
                      <input
                        type="checkbox"
                        id="private-roll"
                        checked={isPrivateRoll}
                        onChange={(e) => setIsPrivateRoll(e.target.checked)}
                        className="w-4 h-4 rounded border-2 border-etmos-gold accent-etmos-gold"
                      />
                      <label htmlFor="private-roll" className="text-sm text-gray-300 flex items-center gap-2">
                        <FiEye size={16} />
                        Rolagem privada (apenas você verá o resultado)
                      </label>
                    </div>
                  </div>
                  
                  {/* Roll Button */}
                  <div className="flex flex-col justify-center items-center lg:min-w-[200px]">
                    <div className="text-center mb-4">
                      <div className="text-sm text-gray-400 mb-2">Fórmula:</div>
                      <div className="text-lg font-bold text-etmos-gold">
                        {diceAmount}×{diceType}{diceBonus !== 0 && (diceBonus > 0 ? ` +${diceBonus}` : ` ${diceBonus}`)}
                      </div>
                    </div>
                    <button
                      onClick={rollDice}
                      className="w-full px-8 py-4 bg-gradient-to-r from-etmos-gold to-yellow-500 text-etmos-dark rounded-xl font-bold text-lg hover:from-yellow-500 hover:to-etmos-gold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-3"
                    >
                      <FiTarget size={24} />
                      ROLAR DADOS
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Character Manager */}
            <section className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-etmos-gold font-serif">Gerenciar NPCs</h2>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowAddNpcModal(true)}
                    className="px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition flex items-center gap-2"
                  >
                    <FiPlus size={16} />
                    Adicionar NPC
                  </button>
                  <Link
                    to={`/characters/new?redirect=campaign-owner&campaignId=${id}&addAsNpc=true`}
                    className="px-4 py-2 bg-etmos-purple text-white rounded-lg font-bold hover:bg-opacity-90 transition flex items-center gap-2 border border-etmos-gold/40"
                  >
                    <FiPlus size={16} />
                    Criar Personagem
                  </Link>
                </div>
              </div>
              
              {/* NPCs in this campaign */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaignNpcs.map((npc) => (
                  <div key={npc.id} className="bg-etmos-purple/80 rounded-xl p-4 border border-etmos-gold/40">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-etmos-gold text-lg">{npc.nome}</h3>
                      <div className="flex gap-2">
                        <Link
                          to={`/characters/${npc.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-etmos-gold hover:text-white transition"
                          title="Abrir ficha do NPC"
                        >
                          <FiExternalLink size={16} />
                        </Link>
                        <button
                          onClick={() => {
                            if (confirm(`Tem certeza que deseja remover ${npc.nome} dos NPCs?`)) {
                              removeCharacterAsNpc(npc.id!);
                            }
                          }}
                          className="text-red-400 hover:text-red-300 transition"
                          title="Remover NPC"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                      <div>
                        <span className="text-gray-400">Nível:</span> {npc.nivel}
                      </div>
                      <div>
                        <span className="text-gray-400">Ano:</span> {npc.anoEscolar}º
                      </div>
                    </div>

                    {/* Health and Stress */}
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div className="flex items-center gap-2">
                        <FiHeart className="text-red-400" size={16} />
                        <span className="text-sm">
                          Ferimentos: <span className="font-bold text-white">{npc.ferimentos.current}/{npc.ferimentos.max}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiZap className="text-yellow-400" size={16} />
                        <span className="text-sm">
                          Estresse: <span className="font-bold text-white">{npc.fadiga.current}/{npc.fadiga.max}</span>
                        </span>
                      </div>
                    </div>

                    {/* Attributes */}
                    <div className="grid grid-cols-3 gap-2 mb-3 p-2 bg-etmos-dark/40 rounded-lg">
                      <div className="text-center">
                        <div className="text-xs text-red-400 font-bold">Alma</div>
                        <div className="text-lg font-bold text-white">{npc.atributos.alma}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-yellow-400 font-bold">Corpo</div>
                        <div className="text-lg font-bold text-white">{npc.atributos.corpo}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-blue-400 font-bold">Mente</div>
                        <div className="text-lg font-bold text-white">{npc.atributos.mente}</div>
                      </div>
                    </div>

                    {/* Selected Cards Count */}
                    {npc.selectedCards?.length > 0 && (
                      <div className="mb-3">
                        <div className="text-sm font-bold text-etmos-gold mb-1">
                          Partículas Mágicas ({npc.selectedCards.length})
                        </div>
                        <div className="text-xs text-gray-400">
                          {npc.selectedCards.length} partículas dominadas
                        </div>
                      </div>
                    )}

                    {/* Concept Preview */}
                    {npc.conceito?.basicos && (
                      <div className="space-y-1 text-sm text-gray-300">
                        <div><span className="text-etmos-gold">Conceito:</span> {npc.conceito.basicos.slice(0, 60)}{npc.conceito.basicos.length > 60 ? '...' : ''}</div>
                      </div>
                    )}
                  </div>
                ))}
                
                {campaignNpcs.length === 0 && (
                  <div className="col-span-2 text-center text-gray-400 py-8">
                    <p className="mb-4">Nenhum NPC adicionado ainda</p>
                    <button
                      onClick={() => setShowAddNpcModal(true)}
                      className="text-etmos-gold hover:underline"
                    >
                      Adicionar primeiro NPC
                    </button>
                    <span className="text-gray-500 mx-2">ou</span>
                    <Link
                      to={`/characters/new?redirect=campaign-owner&campaignId=${id}&addAsNpc=true`}
                      className="text-etmos-gold hover:underline"
                    >
                      criar um novo personagem
                    </Link>
                  </div>
                )}
              </div>
            </section>

            {/* Invite Link */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Link de Convite</h2>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={inviteLink}
                    readOnly
                    className="flex-1 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40"
                  />
                  <button
                    onClick={copyInviteLink}
                    className="px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition flex items-center gap-2"
                  >
                    <FiCopy size={16} />
                    Copiar
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Chat Drawer */}
        {activeDrawer === 'chat' && (
          <aside className="fixed top-16 right-0 h-[calc(100vh-64px)] w-[400px] bg-etmos-dark/90 backdrop-blur-md shadow-2xl border-l border-etmos-gold/30 z-20 flex flex-col">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 border-b border-etmos-gold/20">
              <div className="flex items-center gap-3">
                <FiMessageCircle className="text-etmos-gold" size={22} />
                <h3 className="text-lg font-bold text-etmos-gold">Chat da Sessão</h3>
              </div>
              <div className="flex items-center gap-2">
                {/* Switch to Cards Drawer */}
                <button 
                  onClick={() => setActiveDrawer('cards')} 
                  className="text-etmos-gold hover:text-etmos-gold/80 p-1 rounded-full hover:bg-etmos-gold/20 transition-colors"
                  title="Abrir Cartas de Magia"
                >
                  <FiStar size={22} />
                </button>
              </div>
            </div>
            
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <FiMessageCircle className="mx-auto mb-4 text-4xl" />
                  <p>Chat vazio</p>
                  <p className="text-sm mt-2">As mensagens aparecerão aqui</p>
                </div>
              ) : (
                <>
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="bg-etmos-purple/60 rounded-lg p-3 border border-etmos-gold/20">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-etmos-gold text-sm">{msg.userName}</span>
                        <span className="text-xs text-gray-400">
                          {msg.timestamp.toDate().toLocaleTimeString()}
                        </span>
                      </div>
                      {msg.type === 'dice' || msg.type === 'private-dice' ? (
                        <div className="text-sm">
                          <div className="text-gray-200 mb-1">{msg.message}</div>
                          {msg.diceResult && (
                            <div className="bg-etmos-dark/40 rounded p-2 border border-etmos-gold/30">
                              <div className="text-etmos-gold font-bold text-lg">
                                🎲 {msg.diceResult.dice1} + {msg.diceResult.dice2} + {msg.diceResult.bonus} = {msg.diceResult.total}
                              </div>
                              <div className="text-xs text-gray-400 mt-1">{msg.diceResult.attribute}</div>
                              {msg.isPrivate && (
                                <div className="text-xs text-purple-400 mt-1">🔒 Rolagem privada</div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-200">{msg.message}</div>
                      )}
                    </div>
                  ))}
                  {/* Auto-scroll element */}
                  <div ref={chatMessagesEndRef} />
                </>
              )}
            </div>
            
            {/* Chat Input */}
            <div className="p-4 border-t border-etmos-gold/30">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Digite sua mensagem..."
                  className="flex-1 px-3 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold text-sm"
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="px-3 py-2 bg-etmos-gold text-etmos-dark rounded-lg hover:bg-opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiSend size={16} />
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* Magic Cards Drawer */}
        {activeDrawer === 'cards' && (
          <aside className="fixed top-16 right-0 h-[calc(100vh-64px)] w-[400px] z-20">
            <MagicCardsDrawer
              selectedCards={selectedCards}
              onToggleCard={toggleCard}
              mode="master"
              characters={campaignCharacters}
              isGM={true}
              cardSource={cardSource}
              onCardSourceChange={setCardSource}
              onChatToggle={() => setActiveDrawer('chat')}
              campaignId={id}
            />
          </aside>
        )}

        {/* Private Roll Result Modal */}
        {privateRollResult && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-md shadow-lg border-2 border-etmos-gold">
              <div className="text-center">
                <FiEye className="text-etmos-gold text-4xl mx-auto mb-4" />
                <h3 className="text-xl font-bold text-etmos-gold mb-4">Rolagem Privada</h3>
                
                <div className="bg-etmos-purple/60 rounded-lg p-6 border border-etmos-gold/40 mb-6">
                  <div className="text-3xl font-bold text-etmos-gold mb-2">
                    🎲 {privateRollResult.dice1} + {privateRollResult.dice2} + {privateRollResult.bonus}
                  </div>
                  <div className="text-4xl font-bold text-white mb-2">
                    = {privateRollResult.total}
                  </div>
                  <div className="text-sm text-gray-400">
                    {privateRollResult.timestamp}
                  </div>
                </div>
                
                <div className="text-sm text-gray-300 mb-6">
                  Este resultado é privado e só você pode ver
                </div>
                
                <button
                  onClick={() => setPrivateRollResult(null)}
                  className="px-6 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add NPC Modal */}
        {showAddNpcModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-lg shadow-lg border-2 border-etmos-gold">
              <h3 className="text-xl font-bold text-etmos-gold mb-4">
                Adicionar Personagem como NPC
              </h3>
              
              <p className="text-gray-300 mb-4">
                Selecione um dos seus personagens para adicionar como NPC nesta campanha:
              </p>
              
              {getAvailableCharactersForNpc().length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-gray-400 mb-4">
                    Você não tem personagens disponíveis para usar como NPCs.
                  </p>
                  <Link
                    to={`/characters/new?redirect=campaign-owner&campaignId=${id}&addAsNpc=true`}
                    className="px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
                  >
                    Criar Novo Personagem
                  </Link>
                </div>
              ) : (
                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                  {getAvailableCharactersForNpc().map((character) => (
                    <button
                      key={character.id}
                      onClick={() => addCharacterAsNpc(character.id!)}
                      className="w-full p-3 bg-etmos-purple/60 rounded-lg border border-etmos-gold/40 hover:border-etmos-gold hover:bg-etmos-purple/80 transition text-left"
                    >
                      <div className="font-bold text-etmos-gold">{character.nome}</div>
                      <div className="text-sm text-gray-300">
                        Nível {character.nivel} • {character.anoEscolar}º ano
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <button 
                  className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition" 
                  onClick={() => setShowAddNpcModal(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 