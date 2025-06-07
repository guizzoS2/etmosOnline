import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, chatService } from '../services/firestore';
import type { Campaign, Character, ChatMessage } from '../types/index';
import { FiSend, FiUsers, FiBookOpen, FiSettings, FiX, FiHeart, FiZap, FiShield, FiEye, FiMessageSquare } from 'react-icons/fi';
import { magicCardsData } from '../lib/magicCardsData';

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

const PlayerStatsList: React.FC<{ characters: Character[], isOwner: boolean }> = ({ characters, isOwner }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#1A1625] rounded-lg p-4">
      <h3 className="text-lg font-bold text-gold mb-4">Personagens na Campanha</h3>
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
                  <td className="p-3 font-medium text-white flex items-center gap-3">
                    <DefaultAvatar name={character.nome} />
                    {character.nome}
                  </td>
                  <td className="p-3 text-gray-300">{character.anoEscolar}º</td>
                  <td className="p-3 text-gray-300">{character.ferimentos.current}</td>
                  <td className="p-3 text-gray-300">{character.fadiga.current}</td>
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

const StatDisplay: React.FC<{ icon: React.ReactNode; value: number; label: string; }> = ({ icon, value, label }) => (
  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg">
    <div className="text-gold text-2xl">{icon}</div>
    <div>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  </div>
);

const CharacterInfoPanel: React.FC<{ character: Character | null, isOwner: boolean }> = ({ character, isOwner }) => {
  if (!character) {
    return (
      <div className="bg-[#1A1625] rounded-lg p-4 mb-6">
        <h3 className="text-lg font-bold text-gold">Visão do Mestre</h3>
        <p className="text-gray-400 mt-1">Selecione um jogador na lista para ver seus detalhes e seu tabuleiro de partículas.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1625] rounded-lg p-4 mb-6">
      <h3 className="text-lg font-bold text-gold">{character.nome}</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        <StatDisplay icon={<FiHeart />} value={character.ferimentos.current} label="Ferimentos" />
        <StatDisplay icon={<FiZap />} value={character.fadiga.current} label="Fadiga" />
        <StatDisplay icon={<FiShield />} value={character.nivel} label="Nível" />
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
}> = ({ boardId, cards, title, onRemoveCard, onDropCard, canRemove }) => (
  <div 
    className="bg-black/20 rounded-lg p-4"
    onDragOver={(e) => e.preventDefault()}
    onDrop={(e) => {
      e.preventDefault();
      const card = JSON.parse(e.dataTransfer.getData('application/json'));
      onDropCard(boardId, card);
    }}
  >
    <h4 className="font-bold text-gold mb-3">{title}</h4>
    <div className="min-h-[6rem] border-2 border-dashed border-gray-600 rounded-lg p-2 flex flex-wrap gap-2">
      {cards.map((card, index) => (
         <div key={index} className="bg-[#231F32] rounded-md p-2 relative text-center">
           <span className="font-bold text-sm text-white">{card.abbr}</span>
           <p className="text-xs text-gray-400">{card.name}</p>
           {canRemove && (
            <button
              onClick={() => onRemoveCard(boardId, index)}
              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full h-4 w-4 flex items-center justify-center text-xs"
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

const MagicDrawer: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void;
  userCharacters: Character[];
  isOwner: boolean;
  onRemoveCard: (boardId: string, cardIndex: number) => void;
  onDropCard: (boardId: string, card: any) => void;
  canRemove: boolean;
}> = ({ isOpen, onClose, userCharacters, isOwner, onRemoveCard, onDropCard, canRemove }) => {
  const [activeTab, setActiveTab] = useState('funcoes');

  const handleDragStart = (e: React.DragEvent, card: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
  };

  const renderCard = (card: any) => (
    <div
      key={card.id}
      draggable
      onDragStart={(e) => handleDragStart(e, card)}
      className="bg-[#231F32] rounded-md p-2 cursor-grab active:cursor-grabbing text-center"
    >
      <span className="font-bold text-sm text-white">{card.abbr}</span>
      <p className="text-xs text-gray-400">{card.name}</p>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-[#1A1625] border-l border-white/10 z-[60] p-4 transform transition-transform flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gold">Partículas Mágicas</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-white p-2 text-2xl">&times;</button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isOwner ? (
            // GM View: Tabs with all cards
            <>
              <div className="flex border-b border-white/10 mb-4">
                <button onClick={() => setActiveTab('funcoes')} className={`px-4 py-2 text-sm font-semibold ${activeTab === 'funcoes' ? 'text-gold border-b-2 border-gold' : 'text-gray-400'}`}>Funções</button>
                <button onClick={() => setActiveTab('objetos')} className={`px-4 py-2 text-sm font-semibold ${activeTab === 'objetos' ? 'text-gold border-b-2 border-gold' : 'text-gray-400'}`}>Objetos</button>
                <button onClick={() => setActiveTab('caracteristicas')} className={`px-4 py-2 text-sm font-semibold ${activeTab === 'caracteristicas' ? 'text-gold border-b-2 border-gold' : 'text-gray-400'}`}>Caracts.</button>
                <button onClick={() => setActiveTab('complementos')} className={`px-4 py-2 text-sm font-semibold ${activeTab === 'complementos' ? 'text-gold border-b-2 border-gold' : 'text-gray-400'}`}>Complem.</button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {magicCardsData[activeTab as keyof typeof magicCardsData].map(renderCard)}
              </div>
            </>
        ) : (
            // Player View: Cards from their character sheets
            userCharacters.map(char => (
              <div key={char.id} className="mb-4">
                 <h4 className="font-bold text-gold mb-2">{char.nome}</h4>
                 <div className="grid grid-cols-3 gap-2">
                   {char.selectedCards.map(cardId => {
                      const allCards = Object.values(magicCardsData).flat();
                      const card = allCards.find((c: any) => c.id === cardId);
                      return card ? renderCard(card) : null;
                   })}
                 </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
};

export default function NewCampaign() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMagicDrawerOpen, setMagicDrawerOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // New states for character and card management
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [playerBoards, setPlayerBoards] = useState<{[key: string]: any[]}>({});
  const [userCharacters, setUserCharacters] = useState<Character[]>([]); // For the magic drawer

  // New state for collapsible chat
  const [isChatVisible, setIsChatVisible] = useState(true);

  useEffect(() => {
    if (!campaignId || !user) {
      setError("Informações inválidas para carregar a campanha.");
      setLoading(false);
      return;
    }

    // Listener for campaign characters
    const unsubscribeCampaignChars = characterService.onCampaignCharactersChange(campaignId, (characters) => {
      setCampaignCharacters(characters);
      
      // Initialize player boards
      const initialBoards: {[key: string]: any[]} = {};
      if (campaign?.gmCards?.length) {
        initialBoards['gm'] = campaign.gmCards;
      }
      characters.forEach(character => {
        if (character.id && character.activeCards?.length) {
          initialBoards[character.id] = character.activeCards;
        } else if (character.id) {
          initialBoards[character.id] = [];
        }
      });
      setPlayerBoards(initialBoards);
    });
    
    // Listener for user's own characters (for magic drawer source)
    const unsubscribeUserChars = characterService.onUserCharactersChange(user.id, (characters) => {
      setUserCharacters(characters);
    });

    const loadCampaignData = async () => {
      try {
        setLoading(true);
        const campaignData = await campaignService.getById(campaignId);
        if (!campaignData) {
          setError("Campanha não encontrada.");
          setLoading(false);
          return;
        }
        
        // This is now handled by the real-time listener
        // const playerChars = await characterService.getByCampaignId(campaignId);
        setCampaign(campaignData);
        // setPlayers(playerChars);
      } catch (err) {
        setError("Falha ao carregar os dados da campanha.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCampaignData();

    const isGM = campaign?.gmId === user.id;
    const unsubscribeChat = chatService.onChatMessages(campaignId, user.id, isGM, (newMessages) => {
      setMessages(newMessages);
    });

    return () => {
      unsubscribeChat();
      unsubscribeCampaignChars();
      unsubscribeUserChars();
    }
  }, [campaignId, user?.id, campaign?.gmId]); // campaign?.gmId is a dependency now

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  if (loading) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Carregando campanha...</div>;
  if (error) return <div className="min-h-screen bg-[#0D0B14] text-center p-24 text-red-400">{error}</div>;
  if (!campaign) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Campanha não encontrada.</div>;

  const isOwner = user?.id === campaign.gmId;

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <Link to="/new-dashboard" className="text-xl font-bold text-white">{campaign.name}</Link>
              <p className="text-sm text-gray-400">{campaign.description}</p>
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

      <main className="pt-20 pb-4 h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full">
                {/* Main Content - Player Stats & Boards */}
                <div className="h-full flex flex-col gap-6 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-transparent"
                     style={{gridColumn: isChatVisible ? 'span 3' : 'span 4'}}
                >
                    <PlayerStatsList characters={campaignCharacters} isOwner={isOwner} />
                    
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
                          />
                        ))}
                      </div>
                    </div>
                </div>

                {/* Right Sidebar - Chat */}
                {isChatVisible && (
                  <div className="md:col-span-1 h-full flex flex-col bg-[#1A1625] rounded-lg">
                      <div className="flex-1 p-4 overflow-y-auto">
                          {messages.map(msg => (
                              <div key={msg.id} className="flex items-start gap-3 mb-4">
                                  <DefaultAvatar name={msg.userName} />
                                  <div>
                                      <p className="font-semibold text-white">{msg.userName}</p>
                                      <p className="text-gray-300">{msg.message}</p>
                                      <span className="text-xs text-gray-500">{new Date(msg.timestamp?.toDate()).toLocaleTimeString('pt-BR')}</span>
                                  </div>
                              </div>
                          ))}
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
        isOwner={isOwner}
        onRemoveCard={handleRemoveCard}
        onDropCard={handleDropCard}
        canRemove={isOwner}
      />
    </div>
  );
} 