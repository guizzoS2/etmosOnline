import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, chatService, type Campaign, type Character, type ChatMessage } from '../services/firestore';
import MagicCardsDrawer from '../components/MagicCardsDrawer';
import { 
  FiUser, 
  FiStar,
  FiHeart,
  FiZap,
  FiSend,
  FiSettings,
  FiMessageCircle,
  FiPlus,
  FiX,
  FiMinus,
  FiUserMinus,
  FiRefreshCw
} from 'react-icons/fi';

export default function Campaign() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<'chat' | 'cards'>('chat'); // Only one drawer active at a time
  const [cardSource, setCardSource] = useState<'character' | 'gm'>('character');
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [characterToRemove, setCharacterToRemove] = useState<Character | null>(null);
  
  // Characters
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [userCharacters, setUserCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null);
  const [selectedCharacterData, setSelectedCharacterData] = useState<Character | null>(null);
  
  // Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Chat auto-scroll ref
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);
  
  // Magic Cards
  const [playerBoards, setPlayerBoards] = useState<{[key: string]: any[]}>({});
  
  // Computed values
  const isOwner = campaign?.gmId === user?.id;
  const userCampaignCharacter = campaignCharacters.find(char => char.userId === user?.id);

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

        // Check if user has access
        if (campaignData.gmId !== user.id && !campaignData.playerIds.includes(user.id)) {
          setError('Você não tem acesso a esta campanha');
          return;
        }

        setCampaign(campaignData);
        
        // Load campaign characters with their active cards
        const characters = await characterService.getByCampaignId(id);
        setCampaignCharacters(characters);
        
        // Initialize player boards with character's active cards and GM cards
        const initialBoards: {[key: string]: any[]} = {};
        
        // Add GM cards from campaign
        if (campaignData.gmCards && campaignData.gmCards.length > 0) {
          initialBoards['gm'] = campaignData.gmCards;
        }
        
        // Add character cards from their activeCards
        characters.forEach(character => {
          if (character.activeCards && character.activeCards.length > 0) {
            initialBoards[character.id!] = character.activeCards;
          }
        });
        setPlayerBoards(initialBoards);
        
        // Load user's characters for assignment and magic cards
        const userChars = await characterService.getByUserId(user.id);
        setUserCharacters(userChars);
        console.log('🔍 All user characters loaded:', userChars);
        
        const userCampaignChars = userChars.filter(char => char.campaignId === id);
        console.log('🔍 User characters in this campaign:', userCampaignChars);
        
        // Auto-select first character if available (only on initial load)
        if (userCampaignChars.length > 0 && !selectedCharacter) {
          setSelectedCharacter(userCampaignChars[0].id!);
          setSelectedCharacterData(userCampaignChars[0]);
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

    // Set up real-time listener for character changes to sync cards
    const unsubscribeCharacters = characterService.onUserCharactersChange(user.id, (userCharacters) => {
      console.log('🔍 Real-time user characters update:', userCharacters);
      setUserCharacters(userCharacters);
      
      const userCampaignChars = userCharacters.filter(char => char.campaignId === id);
      
      // Update player boards when character cards change
      setPlayerBoards(prev => {
        const updated = { ...prev };
        userCampaignChars.forEach(character => {
          if (character.activeCards) {
            updated[character.id!] = character.activeCards;
          }
        });
        return updated;
      });
      
      // Update selected character data if it changed (but don't trigger reload)
      if (selectedCharacter) {
        const updatedCharacter = userCampaignChars.find(char => char.id === selectedCharacter);
        if (updatedCharacter) {
          setSelectedCharacterData(updatedCharacter);
        }
      }
    });

    // Set up real-time chat listener
    const unsubscribeChat = chatService.onChatMessages(id, user.id, isOwner, (messages) => {
      setChatMessages(messages);
    });

    return () => {
      unsubscribeCharacters();
      unsubscribeChat();
    };
  }, [id, user, isOwner]); // Added isOwner to dependencies

  // Separate effect for handling character selection changes
  useEffect(() => {
    if (selectedCharacter && userCharacters.length > 0) {
      const character = userCharacters.find(char => char.id === selectedCharacter);
      if (character) {
        setSelectedCharacterData(character);
        console.log('🎯 Character selection updated without campaign reload:', character.nome);
      }
    }
  }, [selectedCharacter, userCharacters]);

  // Handle character selection for magic cards
  const handleCharacterSelect = (characterId: string) => {
    console.log('🔄 Selecting character for cards (no reload):', characterId);
    setSelectedCharacter(characterId);
    // Character data will be updated by the separate useEffect above
  };

  // Assign character to campaign
  const assignCharacter = async (characterId: string) => {
    if (!characterId || !id) return;
    
    try {
      // Update character with campaign ID
      await characterService.update(characterId, { campaignId: id });
      
      // Also add character to campaign's playerIds if not already there
      if (campaign && !campaign.playerIds.includes(user!.id)) {
        await campaignService.update(id, { 
          playerIds: [...campaign.playerIds, user!.id] 
        });
      }
      
      // Refresh data without page reload
      const characters = await characterService.getByCampaignId(id);
      setCampaignCharacters(characters);
      
      const userChars = await characterService.getByUserId(user!.id);
      setUserCharacters(userChars);
      
      // Auto-select the newly assigned character
      setSelectedCharacter(characterId);
      const character = userChars.find(char => char.id === characterId);
      setSelectedCharacterData(character || null);
      
      setShowCharacterModal(false);
      
    } catch (error) {
      console.error('Error assigning character:', error);
    }
  };

  // Remove character from campaign
  const removeCharacterFromCampaign = async (characterId: string) => {
    if (!characterId) return;
    
    try {
      console.log('🔄 Removing character from campaign:', characterId);
      
      // Update character to remove campaign ID (use null instead of undefined)
      await characterService.update(characterId, { campaignId: null as any });
      
      // Refresh data without page reload
      const characters = await characterService.getByCampaignId(id!);
      setCampaignCharacters(characters);
      console.log('🔄 Updated campaign characters:', characters);
      
      const userChars = await characterService.getByUserId(user!.id);
      setUserCharacters(userChars);
      console.log('🔄 Updated user characters:', userChars);
      
      // Clear selection if removed character was selected
      if (selectedCharacter === characterId) {
        setSelectedCharacter(null);
        setSelectedCharacterData(null);
      }
      
      // Remove character's cards from player boards
      setPlayerBoards(prev => {
        const updated = { ...prev };
        delete updated[characterId];
        return updated;
      });
      
      setShowRemoveModal(false);
      setCharacterToRemove(null);
      
      console.log('✅ Character removal completed');
      
    } catch (error) {
      console.error('❌ Error removing character:', error);
    }
  };

  // Send chat message
  const sendMessage = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault(); // Prevent form submission and page reload
    }
    
    if (!newMessage.trim() || !id) return;
    
    try {
      await chatService.sendMessage(id, {
        userId: user!.id,
        userName: user!.displayName || 'Jogador',
        message: newMessage.trim(),
        type: 'message'
      });
      
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  // Handle card drop on player board with persistence and ownership check
  const handleCardDrop = async (e: React.DragEvent, boardId: string) => {
    e.preventDefault();
    
    try {
      const cardData = e.dataTransfer.getData('text/plain');
      if (cardData) {
        const card = JSON.parse(cardData);
        
        // Check if user can drop cards on this board
        if (!canDropOnBoard(boardId)) {
          console.log('❌ User cannot drop cards on this board:', boardId);
          return;
        }
        
        if (card && !playerBoards[boardId]?.find((boardCard: any) => boardCard.id === card.id)) {
          const newCards = [...(playerBoards[boardId] || []), card];
          
          // Update local state immediately
          setPlayerBoards(prev => ({
            ...prev,
            [boardId]: newCards
          }));
          
          // Save to database
          if (boardId === 'gm') {
            // Save GM cards to campaign
            await campaignService.update(id!, { gmCards: newCards });
          } else {
            // Save player cards to character
            await characterService.update(boardId, { activeCards: newCards });
          }
        }
      }
    } catch (error) {
      console.error('Error parsing dropped card data:', error);
    }
  };

  const handleDragOver = (e: React.DragEvent, boardId: string) => {
    e.preventDefault();
    
    // Only allow drop if user can drop on this board
    if (canDropOnBoard(boardId)) {
      e.dataTransfer.dropEffect = 'move';
    } else {
      e.dataTransfer.dropEffect = 'none';
    }
  };

  // Check if user can drop cards on a specific board
  const canDropOnBoard = (boardId: string) => {
    if (isOwner && boardId === 'gm') return true; // GM can drop on GM board
    if (boardId === 'gm') return false; // Players can't drop on GM board
    
    // Players can only drop on their own character's board
    const character = campaignCharacters.find(char => char.id === boardId);
    return character?.userId === user?.id;
  };

  // Remove card from board
  const removeCardFromBoard = async (boardId: string, cardIndex: number) => {
    const currentCards = playerBoards[boardId] || [];
    const newCards = currentCards.filter((_, index) => index !== cardIndex);
    
    // Update local state immediately
    setPlayerBoards(prev => ({
      ...prev,
      [boardId]: newCards
    }));
    
    // Save to database
    try {
      if (boardId === 'gm') {
        // Save GM cards to campaign
        await campaignService.update(id!, { gmCards: newCards });
      } else {
        // Save player cards to character
        await characterService.update(boardId, { activeCards: newCards });
      }
    } catch (error) {
      console.error('Error removing card:', error);
    }
  };

  // Get available characters for assignment with debugging
  const getUnassignedCharacters = () => {
    console.log('🔍 Getting unassigned characters...');
    console.log('🔍 All userCharacters:', userCharacters);
    
    const unassigned = userCharacters.filter(char => {
      console.log(`🔍 Character ${char.nome}: campaignId = ${char.campaignId}`);
      return !char.campaignId;
    });
    
    console.log('🔍 Unassigned characters:', unassigned);
    return unassigned;
  };

  // Check if user can remove a card from a board
  const canRemoveCard = (boardId: string) => {
    if (isOwner) return true; // GM can remove any card
    if (boardId === 'gm') return false; // Players can't remove GM cards
    // Players can only remove cards from their own character's board
    const character = campaignCharacters.find(char => char.id === boardId);
    return character?.userId === user?.id;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-etmos-gold mx-auto mb-4"></div>
          <p className="text-etmos-gold">Carregando campanha...</p>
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
          
          {/* Session Name and Config */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-etmos-gold">{campaign?.name}</span>
              {isOwner && (
                <button
                  onClick={() => navigate(`/campaigns/${id}/manage`)}
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
                  title="Gerenciar Campanha"
                >
                  <FiSettings size={16} />
                </button>
              )}
            </div>
            
            <nav className="flex gap-4 items-center">
              <Link 
                to="/profile" 
                className="flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition"
              >
                <FiUser size={28} />
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Layout - Only one drawer open at a time */}
      <div className="pt-20 min-h-screen flex">
        {/* Main Content - Single drawer margin */}
        <div className="flex-1 mr-[400px] transition-all duration-300">
          <div className="max-w-7xl mx-auto px-6 py-8">
            
            {/* Campaign Title and Add Character */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-4">
                <h1 className="text-4xl font-bold text-etmos-gold font-serif">{campaign?.name}</h1>
                {isOwner && (
                  <button
                    onClick={() => navigate(`/campaigns/${id}/manage`)}
                    className="flex items-center gap-2 px-4 py-2 bg-etmos-purple text-white rounded-lg font-bold hover:bg-opacity-90 transition border border-etmos-gold/40"
                  >
                    <FiSettings size={16} />
                    Gerenciar
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowCharacterModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
              >
                <FiPlus size={20} />
                Adicionar Personagem
              </button>
            </div>

            {/* Characters Info - Limited for Privacy */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Personagens na Campanha</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {campaignCharacters.map((character) => {
                  const isUserCharacter = character.userId === user?.id;
                  return (
                    <div
                      key={character.id}
                        className="bg-etmos-purple/80 rounded-xl p-4 border border-etmos-gold/40 relative"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <FiUser className="text-etmos-gold" size={16} />
                        <span className="font-bold text-etmos-gold">{character.nome}</span>
                        {isUserCharacter && (
                          <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                            Seu
                          </span>
                        )}
                      </div>

                        {/* Remove Character Button - Only for character owner */}
                        {isUserCharacter && (
                          <button
                            onClick={() => {
                              setCharacterToRemove(character);
                              setShowRemoveModal(true);
                            }}
                            className="absolute top-3 right-3 p-1 text-red-400 hover:text-red-300 transition"
                            title="Remover personagem da campanha"
                          >
                            <FiUserMinus size={16} />
                          </button>
                        )}
                      
                      {/* Show basic info for all characters, detailed access only for user's own character */}
                      <div className="space-y-1 text-sm text-gray-300">
                        <div>Nível: {character.nivel}</div>
                        <div>Ano: {character.anoEscolar}º</div>
                        <div className="flex items-center gap-1">
                          <FiHeart className="text-red-400" size={12} />
                          Ferimentos: {character.ferimentos.current}/{character.ferimentos.max}
                        </div>
                        <div className="flex items-center gap-1">
                          <FiZap className="text-yellow-400" size={12} />
                          Estresse: {character.fadiga.current}/{character.fadiga.max}
                        </div>
                        {/* Full character sheet access only for user's own character */}
                        {isUserCharacter ? (
                          <Link 
                            to={`/characters/${character.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-2 text-etmos-gold hover:underline text-sm"
                          >
                            Ver Ficha Completa
                          </Link>
                        ) : (
                          <div className="text-xs text-gray-500 mt-2">
                            Ficha completa é privada
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Card Board Section - Moved to bottom */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Mesa de Cartas</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Campaign Owner Board - Takes full width on larger screens */}
                <div className="md:col-span-2 bg-etmos-purple/80 rounded-xl p-6 border-2 border-etmos-gold min-h-[200px]">
                  <div className="flex items-center gap-3 mb-4">
                    <FiStar className="text-etmos-gold" size={20} />
                    <h3 className="text-lg font-bold text-etmos-gold">Mestre</h3>
                    {isOwner && (
                      <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                        Você
                      </span>
                    )}
                  </div>
                  <div 
                    className={`grid grid-cols-2 md:grid-cols-4 gap-2 min-h-[120px] rounded-lg transition-colors ${
                      canDropOnBoard('gm') 
                        ? 'hover:bg-etmos-gold/10 border-2 border-dashed border-transparent hover:border-etmos-gold/50' 
                        : 'opacity-75'
                    }`}
                    onDragOver={(e) => handleDragOver(e, 'gm')}
                    onDrop={(e) => handleCardDrop(e, 'gm')}
                  >
                    {(playerBoards['gm'] || []).map((card, index) => (
                        <div key={index} className="bg-etmos-dark/60 rounded-lg p-3 border border-etmos-gold/40 relative group">
                        <div className="text-sm font-bold text-etmos-gold">{card.name}</div>
                        <div className="text-xs text-gray-300">({card.abbr})</div>
                          {/* Remove card button - visible to GM */}
                          {canRemoveCard('gm') && (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                removeCardFromBoard('gm', index);
                              }}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-red-600"
                              title="Remover carta"
                            >
                              <FiMinus size={12} />
                            </button>
                          )}
                      </div>
                    ))}
                    {(playerBoards['gm'] || []).length === 0 && (
                      <div className="col-span-2 md:col-span-4 text-center text-gray-400 py-8 border-2 border-dashed border-etmos-gold/40 rounded-lg">
                        Área do Mestre
                      </div>
                    )}
                  </div>
                </div>

                {/* Player Boards */}
                {campaignCharacters.map((character) => {
                  const isUserCharacter = character.userId === user?.id;
                  return (
                    <div key={character.id} className="bg-etmos-purple/80 rounded-xl p-6 border-2 border-etmos-gold/40 min-h-[200px]">
                      <div className="flex items-center gap-3 mb-4">
                        <FiUser className="text-etmos-gold" size={20} />
                        <h3 className="text-lg font-bold text-etmos-gold">{character.nome}</h3>
                        {isUserCharacter && (
                          <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                            Seu
                          </span>
                        )}
                      </div>
                      <div 
                        className={`grid grid-cols-2 gap-2 min-h-[120px] rounded-lg transition-colors ${
                          canDropOnBoard(character.id!) 
                            ? 'hover:bg-etmos-gold/10 border-2 border-dashed border-transparent hover:border-etmos-gold/50' 
                            : 'opacity-75'
                        }`}
                        onDragOver={(e) => handleDragOver(e, character.id!)}
                        onDrop={(e) => handleCardDrop(e, character.id!)}
                      >
                        {(playerBoards[character.id!] || []).map((card, index) => (
                            <div key={index} className="bg-etmos-dark/60 rounded-lg p-3 border border-etmos-gold/40 relative group">
                            <div className="text-sm font-bold text-etmos-gold">{card.name}</div>
                            <div className="text-xs text-gray-300">({card.abbr})</div>
                              {/* Remove card button - visible to card owner or GM */}
                              {canRemoveCard(character.id!) && (
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    removeCardFromBoard(character.id!, index);
                                  }}
                                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition hover:bg-red-600"
                                  title="Remover carta"
                                >
                                  <FiMinus size={12} />
                                </button>
                              )}
                          </div>
                        ))}
                        {(playerBoards[character.id!] || []).length === 0 && (
                          <div className="col-span-2 text-center text-gray-400 py-8 border-2 border-dashed border-etmos-gold/40 rounded-lg">
                            {isUserCharacter ? 'Arraste suas cartas aqui' : `Área de ${character.nome}`}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Chat Drawer - Show when activeDrawer is 'chat' */}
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

      {/* Magic Cards Drawer - Show when activeDrawer is 'cards' */}
      {activeDrawer === 'cards' && (
        <div className="fixed top-16 right-0 h-[calc(100vh-64px)] w-[400px] z-20">
          <MagicCardsDrawer
            selectedCards={cardSource === 'character' && selectedCharacterData ? new Set(selectedCharacterData.selectedCards) : new Set()}
            mode={cardSource === 'gm' && isOwner ? "master" : "campaign"}
            characters={userCharacters.filter(char => char.campaignId === id)} // Only characters in this campaign
            selectedCharacter={selectedCharacter || undefined}
            onCharacterSelect={handleCharacterSelect}
            isGM={isOwner}
            cardSource={cardSource}
            onCardSourceChange={setCardSource}
            onChatToggle={() => setActiveDrawer('chat')} // Switch to chat
            campaignId={id} // Pass campaign ID to avoid window.location usage
          />
        </div>
      )}

      {/* Character Selection Modal */}
      {showCharacterModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-md shadow-lg border-2 border-etmos-gold">
            <h3 className="text-xl font-bold text-etmos-gold mb-4">Adicionar Personagem</h3>
            
            {getUnassignedCharacters().length > 0 ? (
              <div className="space-y-3 mb-6">
                <p className="text-gray-200 text-sm">
                  Escolha um personagem para adicionar a esta campanha:
                </p>
                {getUnassignedCharacters().map((character) => (
                  <button
                    key={character.id}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      assignCharacter(character.id!);
                    }}
                    className="w-full bg-etmos-purple/60 rounded-lg p-4 border border-etmos-gold/40 hover:border-etmos-gold transition text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <FiUser className="text-etmos-gold" size={16} />
                      <div>
                        <div className="text-etmos-gold font-bold">{character.nome}</div>
                        <div className="text-sm text-gray-300">Nível {character.nivel} • {character.anoEscolar}º Ano</div>
                      </div>
                      <FiPlus className="text-green-400 group-hover:text-green-300 ml-auto" size={16} />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mb-6 text-center">
                <div className="bg-etmos-purple/60 rounded-lg p-6 border border-etmos-gold/40 mb-4">
                  <FiUser className="text-gray-400 mx-auto mb-3" size={32} />
                  <p className="text-gray-200 mb-4">Você não tem personagens disponíveis</p>
                  <p className="text-sm text-gray-400">Crie um novo personagem para participar da campanha</p>
                </div>
                <Link 
                  to="/characters/new"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
                  onClick={() => setShowCharacterModal(false)}
                >
                  <FiPlus size={16} />
                  Criar Novo Personagem
                </Link>
              </div>
            )}
            
            <div className="flex justify-end">
              <button 
                type="button"
                className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition" 
                onClick={() => setShowCharacterModal(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Character Confirmation Modal */}
      {showRemoveModal && characterToRemove && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-etmos-dark rounded-xl p-8 w-full max-w-md shadow-lg border-2 border-red-500">
            <div className="text-center mb-6">
              <FiUserMinus className="text-red-400 mx-auto mb-4" size={48} />
              <h3 className="text-xl font-bold text-red-400 mb-2">Remover Personagem</h3>
              <p className="text-gray-200">
                Tem certeza que deseja remover <span className="text-etmos-gold font-bold">{characterToRemove.nome}</span> desta campanha?
              </p>
              <p className="text-sm text-gray-400 mt-2">
                O personagem será desvinculado da campanha, mas não será deletado.
              </p>
            </div>
            
            <div className="flex justify-end gap-3">
              <button 
                type="button"
                className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition" 
                onClick={() => {
                  setShowRemoveModal(false);
                  setCharacterToRemove(null);
                }}
              >
                Cancelar
              </button>
              <button 
                type="button"
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition font-bold"
                onClick={(e) => {
                  e.preventDefault();
                  removeCharacterFromCampaign(characterToRemove.id!);
                }}
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 