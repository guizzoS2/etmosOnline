import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, chatService } from '../services/firestore';
import type { Campaign, Character, ChatMessage } from '../types/index';
import { FiSend, FiBookOpen, FiSettings, FiX, FiEye, FiMessageSquare, FiFilter, FiSearch, FiChevronDown, FiStar, FiChevronLeft, FiPlus } from 'react-icons/fi';
import { magicCardsData } from '../lib/magicCardsData';
import { preloadParticleImages } from '../lib/imageUtils';

const particleImageMap = preloadParticleImages();

const DefaultAvatar: React.FC<{ name: string, size?: string }> = ({ name, size = 'w-8 h-8' }) => {
  const initial = name ? name.charAt(0).toUpperCase() : '?';
  const colors = [ 'bg-purple-600', 'bg-indigo-600', 'bg-blue-600', 'bg-green-600', 'bg-yellow-600', 'bg-red-600' ];
  const color = colors[initial.charCodeAt(0) % colors.length];

  return (
    <div className={`${size} ${color} rounded-full flex items-center justify-center font-bold text-white`}>
      {initial}
    </div>
  )
};

const PlayerStatsList: React.FC<{ characters: Character[], isOwner: boolean, onAddCharacter: () => void }> = ({ characters, isOwner, onAddCharacter }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#1A1625] rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gold">Personagens na Campanha</h3>
        <button 
          onClick={onAddCharacter}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-[#8A63D2] text-white font-medium hover:bg-[#7B58BC] transition-colors"
        >
          <FiPlus size={16} /> Novo Personagem
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Nome</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ano</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ferim.</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Fadiga</th>
                <th className="p-3 text-sm font-semibold uppercase text-gray-400">Idade</th>
                {isOwner && <th className="p-3 text-sm font-semibold uppercase text-gray-400"></th>}
              </tr>
            </thead>
            <tbody>
              {characters.map((character) => (
                <tr key={character.id} className="border-b border-white/5 last:border-b-0">
                  <td className="p-3 font-medium text-white">
                    {character.nome}
                  </td>
                  <td className="p-3 text-gray-300">{character.anoEscolar}º</td>
                  <td className="p-3 text-gray-300">{`${character.ferimentos.current} / ${character.ferimentos.max}`}</td>
                  <td className="p-3 text-gray-300">{`${character.fadiga.current} / ${character.fadiga.max}`}</td>
                  <td className="p-3 text-gray-300">{character.idade}</td>
                  {isOwner && (
                    <td className="p-3">
                      <button 
                        onClick={() => navigate(`/new-characters/${character.id}`)}
                        className="text-gray-400 hover:text-gold transition-colors"
                        title={`Ver ficha de ${character.nome}`}
                      >
                        <FiEye />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
      </div>
    </div>
  );
};

// =======================================================================================
// NEW MAGIC DRAWER & PARTICLE CARD COMPONENTS
// =======================================================================================

const ParticleCard: React.FC<{ 
  card: any; 
  onDragStart?: (e: React.DragEvent, card: any) => void;
  isTableau?: boolean;
  style?: React.CSSProperties;
}> = ({ card, onDragStart, isTableau = false, style }) => (
  <div 
    draggable={!!onDragStart}
    onDragStart={(e) => onDragStart && onDragStart(e, card)}
    className={`
      flex-shrink-0 bg-cover bg-center rounded-lg shadow-lg relative
      origin-bottom transition-all duration-300 ease-out
      ${isTableau 
        ? 'w-24 h-36' 
        : 'w-32 h-44 cursor-grab active:cursor-grabbing hover:z-20 hover:scale-105 hover:-translate-y-2'
      }
    `}
    style={{ 
      backgroundImage: `url(${particleImageMap[card.id]})`,
      ...style 
    }}
    title={card.name}
  />
);

const MagicDrawer: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void;
  userCharacters: Character[]; // Characters belonging to the logged-in user
  campaignCharacters: Character[]; // All characters in the campaign
  isOwner: boolean; // GM status
}> = ({ isOpen, onClose, userCharacters, campaignCharacters, isOwner }) => {
  // Filter States
  const [filterType, setFilterType] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // View States
  const [isMasterView, setIsMasterView] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState<string>('all-mine');

  const handleDragStart = (e: React.DragEvent, card: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
  };
  
  const categoryNameMapping: { [key: string]: string } = {
    funcoes: 'Função',
    objetos: 'Objeto',
    caracteristicas: 'Característica',
    complementos: 'Complemento'
  };
  
  // Determine which cards to show based on view mode and selected deck
  const particleSource = useMemo(() => {
    const allCards = Object.values(magicCardsData).flat();

    if (isOwner && isMasterView) {
      return allCards; // GM Master View: All cards
    }
    
    let targetCharacter;
    if (isOwner) { // GM is viewing a specific character's deck
      targetCharacter = campaignCharacters.find(c => c.id === selectedDeckId);
    } else { // Player is viewing their own decks
      if (selectedDeckId === 'all-mine') {
        const allUserCardIds = new Set(userCharacters.flatMap(c => c.selectedCards));
        return allCards.filter(card => allUserCardIds.has(card.id));
      }
      targetCharacter = userCharacters.find(c => c.id === selectedDeckId);
    }

    if (targetCharacter) {
      const charCardIds = new Set(targetCharacter.selectedCards);
      return allCards.filter(card => charCardIds.has(card.id));
    }

    return []; // Default to empty if no selection matches
  }, [isOwner, isMasterView, selectedDeckId, userCharacters, campaignCharacters]);

  const filteredParticles = useMemo(() => {
    return particleSource.filter(card => {
      const typeMatch = filterType ? card.category === filterType : true;
      const searchMatch = searchTerm ? card.name.toLowerCase().includes(searchTerm.toLowerCase()) : true;
      return typeMatch && searchMatch;
    });
  }, [particleSource, filterType, searchTerm]);

  const categories = Object.keys(magicCardsData);

  // When the drawer opens or owner status changes, reset view
  useEffect(() => {
    if (isOpen) {
      if (isOwner) {
        // Only set if the selected ID is not a valid character ID or is different from the first one
        if (!campaignCharacters.find(c => c.id === selectedDeckId)) {
          setSelectedDeckId(campaignCharacters[0]?.id || '');
        }
      } else {
        setSelectedDeckId('all-mine');
      }
      setIsMasterView(false);
    }
  }, [isOpen, isOwner, campaignCharacters, selectedDeckId]);


  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 z-[60] text-white
                  transform transition-transform duration-500 ease-in-out
                  ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
    >
      <div className="bg-gradient-to-t from-[#100C19] to-[#1A1625]/90 backdrop-blur-md border-t-2 border-gold/50 pt-3 pb-4 rounded-t-lg">
        {/* Drawer Header */}
        <div className="flex justify-between items-center mb-2 px-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h3 className="text-xl font-bold text-gold playfair-display">Partículas</h3>
            
            {/* Deck Selector */}
            <div className="relative">
              <select 
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
                disabled={isMasterView}
                className="appearance-none bg-[#100C19] border border-white/10 rounded-full py-1.5 pl-4 pr-8 text-sm
                           focus:outline-none focus:ring-2 focus:ring-gold/50 disabled:opacity-50"
              >
                {isOwner ? (
                  campaignCharacters.map(char => <option key={char.id} value={char.id}>{char.nome}</option>)
                ) : (
                  <>
                    <option value="all-mine">Todas as minhas</option>
                    {userCharacters.map(char => <option key={char.id} value={char.id}>{char.nome}</option>)}
                  </>
                )}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
            </div>

            {/* Master View Toggle */}
            {isOwner && (
              <button 
                onClick={() => setIsMasterView(!isMasterView)}
                className={`flex items-center gap-2 px-3 py-1 text-xs rounded-full transition-colors
                           ${isMasterView ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
              >
                <FiStar size={12} /> Visão do Mestre
              </button>
            )}
          </div>
          <button onClick={onClose} className="p-2 text-3xl hover:text-gold">&times;</button>
        </div>

        {/* Card Hand */}
        <div className="flex gap-4 overflow-x-auto p-4 min-h-[14rem] items-center">
          {filteredParticles.length > 0 ? (
            filteredParticles.map((card) => (
              <ParticleCard 
                key={card.id} 
                card={card} 
                onDragStart={handleDragStart} 
              />
            ))
          ) : (
            <div className="flex items-center justify-center w-full">
              <p className="text-gray-400">Nenhuma partícula para exibir.</p>
            </div>
          )}
        </div>
        
        {/* Filters */}
        <div className="flex justify-start items-center gap-2 mt-2 px-4">
          <FiFilter className="text-gray-400"/>
          <button 
             onClick={() => setFilterType(null)} 
             className={`px-3 py-1 text-xs rounded-full transition-colors ${!filterType ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
           >
            Todas
          </button>
          {categories.map(category => (
            <button 
              key={category} 
              onClick={() => setFilterType(categoryNameMapping[category])}
              className={`px-3 py-1 text-xs rounded-full capitalize transition-colors ${filterType === categoryNameMapping[category] ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
            >
              {category.replace('caracteristicas', 'caracts.')}
            </button>
          ))}
          <div className="relative ml-auto">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#100C19] border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm w-36
                         focus:outline-none focus:ring-2 focus:ring-gold/50"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const MagicCardBoard: React.FC<{
  boardId: string;
  cards: any[];
  title: string;
  onRemoveCard: (boardId: string, cardIndex: number) => void;
  onDropCard: (boardId: string, card: any) => void;
  canRemove: boolean;
  canDrop: boolean;
}> = ({ boardId, cards, title, onRemoveCard, onDropCard, canRemove, canDrop }) => (
  <div 
    className="bg-black/20 rounded-lg p-4"
    onDragOver={(e) => {
      if (canDrop) {
        e.preventDefault();
      }
    }}
    onDrop={(e) => {
      if (!canDrop) return;
      e.preventDefault();
      const card = JSON.parse(e.dataTransfer.getData('application/json'));
      onDropCard(boardId, card);
    }}
  >
    <h4 className="font-bold text-gold mb-3">{title}</h4>
    <div className="min-h-[10rem] border-2 border-dashed border-gray-600 rounded-lg p-2 flex flex-wrap gap-3 items-center justify-center">
      {cards.map((card, index) => (
         <div key={index} className="relative">
           <ParticleCard card={card} isTableau={true} />
           {canRemove && (
            <button
              onClick={() => onRemoveCard(boardId, index)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs z-10 hover:scale-110 transition-transform"
            >
              <FiX />
            </button>
           )}
         </div>
      ))}
      {cards.length === 0 && (
        <p className="text-gray-500 text-sm self-center mx-auto">Arraste as partículas aqui</p>
      )}
    </div>
  </div>
);

export default function NewCampaign() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMagicDrawerOpen, setMagicDrawerOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // New states for character and card management
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [playerBoards, setPlayerBoards] = useState<{[key: string]: any[]}>({});
  const [userCharacters, setUserCharacters] = useState<Character[]>([]); // For the magic drawer

  // New state for collapsible chat
  const [isChatVisible, setIsChatVisible] = useState(true);

  // Magic card boards state
  const [magicCardBoards, setMagicCardBoards] = useState<Record<string, any[]>>({});

  // Add character modal states
  const [showAddCharacterModal, setShowAddCharacterModal] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState('');
  const [showCreateCharacterPrompt, setShowCreateCharacterPrompt] = useState(false);

  const mainContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!campaignId || !user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Listener for campaign data
    const unsubscribeCampaign = campaignService.onCampaignChange(campaignId, (campaignData: Campaign | null) => {
      if (!campaignData) {
        setError("Campanha não encontrada.");
        setCampaign(null);
        setLoading(false);
        return;
      }
      setCampaign(campaignData);
      if (campaignData.magicCardBoards) {
        setMagicCardBoards(prev => ({ ...prev, ...campaignData.magicCardBoards }));
      }
    });

    // Listener for characters
    const unsubscribeCharacters = characterService.onCampaignCharactersChange(campaignId, (allChars: Character[]) => {
      setCampaignCharacters(allChars);
      const userChars = allChars.filter(c => c.userId === user.id);
      setUserCharacters(userChars);
      
      // Initialize boards for all characters if they don't exist
      setPlayerBoards(prevBoards => {
        const newBoards = {...prevBoards};
        allChars.forEach(char => {
          if (char.id && !newBoards[char.id]) newBoards[char.id] = [];
        });
        if (!newBoards['gm-board']) newBoards['gm-board'] = [];
        return newBoards;
      });
    });

    // Listener for chat messages
    const isGM = campaign?.gmId === user.id;
    const unsubscribeChat = chatService.onChatMessages(campaignId, user.id, isGM, (newMessages: ChatMessage[]) => {
      setMessages(newMessages);
    });

    setLoading(false);

    // Cleanup function
    return () => {
      unsubscribeCampaign();
      unsubscribeCharacters();
      unsubscribeChat();
    };
  }, [campaignId, user?.id, campaign?.gmId]); // campaign.gmId is needed for the chat listener

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-scroll to bottom on page load
  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !campaignId) return;

    await chatService.sendMessage(campaignId, {
      userId: user.id,
      userName: user.displayName || 'Anônimo',
      message: newMessage,
      type: 'message'
    });
    setNewMessage('');
  };

  const handleRemoveCard = async (boardId: string, cardIndex: number) => {
    const board = playerBoards[boardId];
    if (!board) return;

    const newCards = [...board];
    newCards.splice(cardIndex, 1);

    const newBoards = { ...playerBoards, [boardId]: newCards };
    setPlayerBoards(newBoards);

    // Persist change to Firestore
    if (boardId === 'gm' && campaign?.id) {
        await campaignService.update(campaign.id, { gmCards: newCards });
    } else {
        await characterService.update(boardId, { activeCards: newCards });
    }
  };

  const handleDropCard = async (boardId: string, card: any) => {
    const board = playerBoards[boardId] || [];
    const newCards = [...board, card];
    const newBoards = { ...playerBoards, [boardId]: newCards };
    setPlayerBoards(newBoards);

    // Persist change to Firestore
    if (boardId === 'gm' && campaign?.id) {
        await campaignService.update(campaign.id, { gmCards: newCards });
    } else {
        await characterService.update(boardId, { activeCards: newCards });
    }
  };

  // Get characters available to add to campaign
  const getAvailableCharacters = () => {
    if (!user?.id) return [];
    return userCharacters.filter(char => !char.campaignId);
  };

  // Add existing character to campaign
  const addCharacterToCampaign = async (characterId: string) => {
    if (!characterId || !campaignId) return;
    
    try {
      await characterService.update(characterId, { campaignId });
      
      // Refresh campaign characters
      const characters = await characterService.getByCampaignId(campaignId);
      setCampaignCharacters(characters);
      
      // Refresh user characters
      const userChars = await characterService.getByUserId(user!.id);
      setUserCharacters(userChars);
      
      setShowAddCharacterModal(false);
    } catch (error) {
      console.error('Error adding character to campaign:', error);
    }
  };

  // Create new character and add to campaign
  const createAndAddCharacter = async () => {
    if (!newCharacterName.trim()) return;
    
    try {
      // Navigate to character creation with campaign info
      navigate(`/characters/new?name=${encodeURIComponent(newCharacterName)}&campaignId=${campaignId}&returnTo=campaign`);
    } catch (error) {
      console.error('Error creating character:', error);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Carregando campanha...</div>;
  if (error) return <div className="min-h-screen bg-[#0D0B14] text-center p-24 text-red-400">{error}</div>;
  if (!campaign) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Campanha não encontrada.</div>;

  const isOwner = user?.id === campaign.gmId;

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link to="/new-dashboard" className="text-white p-2 rounded-full hover:bg-white/10 transition-colors" title="Voltar ao Dashboard">
                <FiChevronLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">{campaign.name}</h1>
                <p className="text-sm text-gray-400">{campaign.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsChatVisible(!isChatVisible)}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-white/10 text-white text-sm font-medium hover:bg-[#8A63D2]/50 transition-colors"
              >
                <FiMessageSquare /> Chat
              </button>
              <button onClick={() => setMagicDrawerOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-md bg-white/10 text-white text-sm font-medium hover:bg-[#8A63D2]/50 transition-colors">
                <FiBookOpen /> Partículas
              </button>
              {isOwner && (
                 <Link to={`/new-campaigns/${campaignId}/manage`} className="flex items-center gap-2 px-4 py-2 rounded-md bg-white/10 text-white text-sm font-medium hover:bg-[#8A63D2]/50 transition-colors">
                  <FiSettings /> Gerenciar
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className={`pt-20 h-screen transition-all duration-500 ${isMagicDrawerOpen ? 'pb-[18rem]' : 'pb-4'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full">
                {/* Main Content - Player Stats & Boards */}
                <div className="h-full flex flex-col gap-6 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent max-h-[calc(100vh-8rem)]"
                     style={{gridColumn: isChatVisible ? 'span 3' : 'span 4'}}
                >
                    <PlayerStatsList characters={campaignCharacters} isOwner={isOwner} onAddCharacter={() => setShowAddCharacterModal(true)} />
                    
                    {/* Magic Card Boards Section */}
                    <div className="bg-[#1A1625] rounded-lg p-4">
                      <h3 className="text-lg font-bold text-gold mb-4">Tabuleiros de Partículas</h3>
                      <div className="space-y-4">
                        {isOwner && (
                          <MagicCardBoard 
                            boardId="gm"
                            cards={playerBoards['gm'] || []}
                            title="Tabuleiro do Mestre"
                            onRemoveCard={handleRemoveCard}
                            onDropCard={handleDropCard}
                            canRemove={true}
                            canDrop={isOwner}
                          />
                        )}
                        {campaignCharacters.map(char => (
                          <MagicCardBoard 
                            key={char.id}
                            boardId={char.id!}
                            cards={playerBoards[char.id!] || []}
                            title={`Tabuleiro de ${char.nome}`}
                            onRemoveCard={handleRemoveCard}
                            onDropCard={handleDropCard}
                            canRemove={isOwner || user?.id === char.userId}
                            canDrop={user?.id === char.userId}
                          />
                        ))}
                      </div>
                    </div>
                </div>

                {/* Right Sidebar - Chat */}
                {isChatVisible && (
                  <div className="md:col-span-1 h-full flex flex-col bg-[#1A1625] rounded-lg max-h-[calc(100vh-8rem)]">
                      <div className="flex-1 p-4 overflow-y-auto space-y-4">
                          {messages.map(msg => {
                              const isCurrentUser = msg.userId === user?.id;
                              return (
                                <div key={msg.id} className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                                  {!isCurrentUser && <p className="text-sm text-gray-400 ml-2 mb-1">{msg.userName}</p>}
                                  {msg.type === 'dice' || msg.type === 'private-dice' ? (
                                    <div className="w-full">
                                      <div className="text-sm text-gray-200 mb-1">{msg.message}</div>
                                      {msg.diceResult && (
                                        <div className="bg-black/40 rounded-lg p-3 border border-gold/30">
                                          <div className="text-gold font-bold text-lg">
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
                                    <div className={`px-4 py-2 rounded-lg max-w-xs md:max-w-sm ${isCurrentUser ? 'bg-lilac text-deep-purple rounded-br-none' : 'bg-[#231F32] text-gray-200 rounded-bl-none'}`}>
                                        <p>{msg.message}</p>
                                    </div>
                                  )}
                                  <span className={`text-xs text-gray-500 mt-1 ${isCurrentUser ? 'mr-2' : 'ml-2'}`}>
                                    {new Date(msg.timestamp?.toDate()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              );
                          })}
                          <div ref={chatEndRef} />
                      </div>
                      <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10">
                          <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Digite sua mensagem..."
                                className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white placeholder-gray-400 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
                              />
                              <button type="submit" className="p-3 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC]">
                                  <FiSend />
                              </button>
                          </div>
                      </form>
                  </div>
                )}
            </div>
        </div>
      </main>
      
      <MagicDrawer 
        isOpen={isMagicDrawerOpen} 
        onClose={() => setMagicDrawerOpen(false)}
        userCharacters={userCharacters}
        campaignCharacters={campaignCharacters}
        isOwner={isOwner}
      />

      {/* Add Character Modal */}
      {showAddCharacterModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1625] rounded-xl p-6 w-full max-w-md shadow-lg border border-white/10">
            <h3 className="text-xl font-bold text-gold mb-4">Adicionar Personagem à Campanha</h3>
            
            {getAvailableCharacters().length > 0 ? (
              <div className="space-y-3 mb-6">
                <p className="text-gray-200 text-sm">Escolha um personagem para adicionar a esta campanha:</p>
                {getAvailableCharacters().map((character) => (
                  <button
                    key={character.id}
                    onClick={() => addCharacterToCampaign(character.id!)}
                    className="w-full p-3 bg-[#231F32]/70 rounded-lg border border-white/10 hover:border-gold hover:bg-[#231F32] transition text-left"
                  >
                    <div className="font-bold text-gold">{character.nome}</div>
                    <div className="text-sm text-gray-400">Nível {character.nivel} • {character.anoEscolar}º Ano</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-200 mb-4">Você não tem personagens disponíveis para adicionar.</p>
                <p className="text-sm text-gray-400 mb-4">Crie um novo personagem primeiro:</p>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newCharacterName}
                    onChange={(e) => setNewCharacterName(e.target.value)}
                    placeholder="Nome do personagem"
                    className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:border-gold focus:outline-none"
                  />
                  <button
                    onClick={createAndAddCharacter}
                    disabled={!newCharacterName.trim()}
                    className="w-full px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#7B58BC] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Criar Personagem
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setShowAddCharacterModal(false);
                  setNewCharacterName('');
                }}
                className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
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