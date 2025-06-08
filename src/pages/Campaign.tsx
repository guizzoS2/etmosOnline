import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { campaignService, characterService, chatService } from '../services/firestore';
import type { Campaign, Character, ChatMessage } from '../types';
import MagicCardsDrawer, { getCardImageUrl } from '../components/MagicCardsDrawer';
import MagicDrawer from '../components/ui/MagicDrawer';
import Button from '../components/ui/Button';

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
  FiUserMinus
} from 'react-icons/fi';
import Header from '../components/Header';

// Magic Cards Data
const magicCardsData = {
  funcoes: [
    { id: 'alterar', name: 'Alterar', abbr: 'Al', category: 'Função' },
    { id: 'aprisionar', name: 'Aprisionar', abbr: 'Ar', category: 'Função' },
    { id: 'atacar', name: 'Atacar/Ferir', abbr: 'Im', category: 'Função' },
    { id: 'atrair', name: 'Atrair/Repelir', abbr: 'Ir', category: 'Função' },
    { id: 'banir', name: 'Banir', abbr: 'En', category: 'Função' },
    { id: 'controlar', name: 'Controlar', abbr: 'Et', category: 'Função' },
    { id: 'destruir', name: 'Destruir', abbr: 'As', category: 'Função' },
    { id: 'empoderar', name: 'Empoderar', abbr: 'Em', category: 'Função' },
    { id: 'enfraquecer', name: 'Enfraquecer', abbr: 'In', category: 'Função' },
    { id: 'invocar', name: 'Invocar/Criar', abbr: 'Ev', category: 'Função' },
    { id: 'juntar', name: 'Juntar/Conectar', abbr: 'Un', category: 'Função' },
    { id: 'marcar', name: 'Marcar', abbr: 'Es', category: 'Função' },
    { id: 'proteger', name: 'Proteger', abbr: 'Am', category: 'Função' },
    { id: 'restaurar', name: 'Restaurar', abbr: 'An', category: 'Função' },
    { id: 'revelar', name: 'Revelar', abbr: 'Il', category: 'Função' },
    { id: 'transmitir', name: 'Transmitir', abbr: 'Or', category: 'Função' },
    { id: 'transportar', name: 'Transportar', abbr: 'It', category: 'Função' }
  ],
  objetos: [
    { id: 'abstrato', name: 'Abstrato', abbr: 'Ala', category: 'Objeto' },
    { id: 'alma', name: 'Alma', abbr: 'Ani', category: 'Objeto' },
    { id: 'animais', name: 'Animais', abbr: 'Ali', category: 'Objeto' },
    { id: 'aura', name: 'Aura', abbr: 'Iro', category: 'Objeto' },
    { id: 'cadaver', name: 'Cadáver', abbr: 'Eva', category: 'Objeto' },
    { id: 'clima', name: 'Clima', abbr: 'Ayu', category: 'Objeto' },
    { id: 'comida', name: 'Comida', abbr: 'Ibo', category: 'Objeto' },
    { id: 'construcao', name: 'Construção', abbr: 'Omu', category: 'Objeto' },
    { id: 'elemento', name: 'Elemento', abbr: 'Eli', category: 'Objeto' },
    { id: 'explosao', name: 'Explosão', abbr: 'Epi', category: 'Objeto' },
    { id: 'inanimado', name: 'Inanimado', abbr: 'Exa', category: 'Objeto' },
    { id: 'informacao', name: 'Informação', abbr: 'Azi', category: 'Objeto' },
    { id: 'mente', name: 'Mente/Pensamento', abbr: 'Imu', category: 'Objeto' },
    { id: 'pessoa', name: 'Pessoa', abbr: 'Ivi', category: 'Objeto' },
    { id: 'sentido', name: 'Sentido', abbr: 'Una', category: 'Objeto' },
    { id: 'tecnologia', name: 'Tecnologia', abbr: 'Ina', category: 'Objeto' },
    { id: 'tempo', name: 'Tempo', abbr: 'Anu', category: 'Objeto' },
    { id: 'terreno', name: 'Terreno', abbr: 'Era', category: 'Objeto' },
    { id: 'vegetacao', name: 'Vegetação/Flora', abbr: 'Ora', category: 'Objeto' }
  ],
  caracteristicas: [
    { id: 'acido', name: 'Ácido', abbr: 'Dum', category: 'Característica' },
    { id: 'agua', name: 'Água', abbr: 'Quan', category: 'Característica' },
    { id: 'ar', name: 'Ar', abbr: 'Aer', category: 'Característica' },
    { id: 'armas', name: 'Armas', abbr: 'Impe', category: 'Característica' },
    { id: 'cheiro', name: 'Cheiro', abbr: 'Kar', category: 'Característica' },
    { id: 'corpo', name: 'Corpo', abbr: 'Phys', category: 'Característica' },
    { id: 'dimensional', name: 'Dimensional', abbr: 'Rat', category: 'Característica' },
    { id: 'eletrico', name: 'Elétrico', abbr: 'Triz', category: 'Característica' },
    { id: 'emocao', name: 'Emoção', abbr: 'Bhas–', category: 'Característica' },
    { id: 'escuridao', name: 'Escuridão', abbr: 'Ten', category: 'Característica' },
    { id: 'fogo', name: 'Fogo', abbr: 'Ig', category: 'Característica' },
    { id: 'forca', name: 'Força', abbr: 'Vib', category: 'Característica' },
    { id: 'gravidade', name: 'Gravidade', abbr: 'Ym', category: 'Característica' },
    { id: 'idioma', name: 'Idioma', abbr: 'Hin', category: 'Característica' },
    { id: 'ilusao', name: 'Ilusão', abbr: 'Alui', category: 'Característica' },
    { id: 'loucura', name: 'Loucura', abbr: 'Mok', category: 'Característica' },
    { id: 'luz', name: 'Luz', abbr: 'Lum', category: 'Característica' },
    { id: 'magia', name: 'Magia', abbr: 'Mag', category: 'Característica' },
    { id: 'movimento', name: 'Movimento', abbr: 'Tum', category: 'Característica' },
    { id: 'municao', name: 'Munição', abbr: 'Sag', category: 'Característica' },
    { id: 'necrotico', name: 'Necrótico', abbr: 'Necro', category: 'Característica' },
    { id: 'nojento', name: 'Nojento/Secreção', abbr: 'Apu', category: 'Característica' },
    { id: 'paladar', name: 'Paladar', abbr: 'Gus', category: 'Característica' },
    { id: 'pedra', name: 'Pedra', abbr: 'Roc', category: 'Característica' },
    { id: 'radiacao', name: 'Radiação', abbr: 'Cand', category: 'Característica' },
    { id: 'reflexo', name: 'Reflexo/Espelho', abbr: 'Kan', category: 'Característica' },
    { id: 'sangue', name: 'Sangue', abbr: 'Hem', category: 'Característica' },
    { id: 'som', name: 'Som', abbr: 'Mul', category: 'Característica' },
    { id: 'sono', name: 'Sono', abbr: 'Cysg', category: 'Característica' },
    { id: 'tecido', name: 'Tecido', abbr: 'Tuni', category: 'Característica' },
    { id: 'terra', name: 'Terra', abbr: 'Mun', category: 'Característica' },
    { id: 'velocidade', name: 'Velocidade', abbr: 'Ast', category: 'Característica' },
    { id: 'veneno', name: 'Veneno', abbr: 'Tox', category: 'Característica' },
    { id: 'visao', name: 'Visão', abbr: 'Ocul', category: 'Característica' }
  ],
  complementos: [
    // Level 1 (everyone gets these)
    { id: 'maior', name: 'Maior', abbr: 'Mor', category: 'Complemento', requiredLevel: 1 },
    { id: 'menor', name: 'Menor', abbr: 'Min', category: 'Complemento', requiredLevel: 1 },
    { id: 'circulo', name: 'Círculo/Redoma/Esfera', abbr: 'San', category: 'Complemento', requiredLevel: 1 },
    { id: 'parede', name: 'Parede/Barreira/Muralha', abbr: 'Sar', category: 'Complemento', requiredLevel: 1 },
    { id: 'objeto_geral', name: 'Objeto em Geral', abbr: 'Sin', category: 'Complemento', requiredLevel: 1 },
    // Level 2
    { id: 'adicao', name: 'Adição', abbr: 'Ag', category: 'Complemento', requiredLevel: 2 },
    // Level 3
    { id: 'variacao', name: 'Variação', abbr: 'Ada-', category: 'Complemento', requiredLevel: 3 },
    { id: 'negacao', name: 'Negação', abbr: 'No-', category: 'Complemento', requiredLevel: 3 },
    { id: 'derivacao', name: 'Derivação', abbr: 'Mut-', category: 'Complemento', requiredLevel: 3 },
    // Level 4
    { id: 'inerte', name: 'Inerte', abbr: 'Itam', category: 'Complemento', requiredLevel: 4 }
  ]
};

export default function Campaign() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<'chat' | 'cards'>('chat');
  const [cardSource, setCardSource] = useState<'character' | 'gm'>('character');
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [characterToRemove, setCharacterToRemove] = useState<Character | null>(null);
  const [isMasterView, setIsMasterView] = useState(false);
  
  // Mobile states
  const [isMobile, setIsMobile] = useState(false);
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [showCardsDrawer, setShowCardsDrawer] = useState(false);
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [isMobileMasterView, setIsMobileMasterView] = useState(false);
  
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


  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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

    // Set up real-time listener for campaign changes to sync GM cards and other players' cards
    const unsubscribeCampaign = campaignService.onCampaignChange(id, (campaignData) => {
      if (campaignData) {
        console.log('🔄 Real-time campaign update:', campaignData);
        setCampaign(campaignData);
        
        // Update GM cards if they changed
        setPlayerBoards(prev => ({
          ...prev,
          gm: campaignData.gmCards || []
        }));
      }
    });

    // Set up real-time listener for all campaign characters to sync everyone's cards
    const unsubscribeCampaignCharacters = characterService.onCampaignCharactersChange(id, (characters: Character[]) => {
      console.log('🔄 Real-time campaign characters update:', characters);
      setCampaignCharacters(characters);
      
      // Update player boards with all character cards
      setPlayerBoards(prev => {
        const updated = { ...prev };
        characters.forEach((character: Character) => {
          if (character.activeCards && character.activeCards.length > 0) {
            updated[character.id!] = character.activeCards;
          } else if (updated[character.id!]) {
            // Clear cards if character has no active cards
            updated[character.id!] = [];
          }
        });
        return updated;
      });
    });

    // Set up real-time chat listener
    const unsubscribeChat = chatService.onChatMessages(id, user.id, isOwner, (messages) => {
      setChatMessages(messages);
    });

    return () => {
      unsubscribeCharacters();
      unsubscribeCampaign();
      unsubscribeCampaignCharacters();
      unsubscribeChat();
    };
  }, [id, user, isOwner]);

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
      <Header 
        title={campaign?.name}
        showSettings={isOwner}
        settingsLink={`/campaigns/${id}/manage`}
      />
      
      {/* Mobile Chat Icon */}
      {isMobile && (
        <Button
          variant="icon"
          onClick={() => setShowChatDrawer(true)}
          className={`fixed bottom-4 left-4 bg-etmos-gold text-etmos-purple shadow-lg hover:bg-yellow-600 transition-all duration-300 ${
            showCardsDrawer ? 'z-10 pointer-events-none opacity-50' : 'z-30'
          }`}
          size="lg"
        >
          <FiMessageCircle size={24} />
        </Button>
      )}

      {/* Mobile Cards Icon */}
      {isMobile && (
        <Button
          variant="icon"
          onClick={() => setShowCardsDrawer(true)}
          className={`fixed bottom-4 right-4 bg-etmos-gold text-etmos-purple shadow-lg hover:bg-yellow-600 transition-all duration-300 ${
            showCardsDrawer ? 'z-10 pointer-events-none opacity-50' : 'z-30'
          }`}
          size="lg"
        >
          <FiStar size={24} />
        </Button>
      )}
      
      {/* Main Layout - Responsive */}
      <div className="pt-20 min-h-screen flex">
        {/* Main Content */}
        <div className={`flex-1 ${!isMobile ? 'mr-[400px]' : ''} transition-all duration-300`}>
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
            
            {/* Campaign Title and Add Character */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div className="flex items-center gap-4">
                <h1 className="text-2xl md:text-4xl font-bold text-etmos-gold font-cinzel">{campaign?.name}</h1>
                {isOwner && (
                  <Button
                    variant="secondary"
                    onClick={() => navigate(`/campaigns/${id}/manage`)}
                    icon={<FiSettings size={16} />}
                    className="hidden md:flex"
                  >
                    Gerenciar
                  </Button>
                )}
              </div>

             
              <Button
                variant="third"
                onClick={() => setShowCharacterModal(true)}
                icon={<FiPlus size={20} />}
                fullWidth={isMobile}
              >
                Adicionar Personagem
              </Button>
            </div>

            {/* Characters Info - Mobile Responsive */}
            <section className="mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-etmos-gold mb-6 font-cinzel">Personagens na Campanha</h2>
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
                        <Button
                          variant="icon"
                          onClick={() => {
                            setCharacterToRemove(character);
                            setShowRemoveModal(true);
                          }}
                          className="absolute top-3 right-3 text-red-400 hover:text-red-300"
                          size="sm"
                        >
                          <FiUserMinus size={16} />
                        </Button>
                      )}
                      
                      {/* Character Info */}
                      <div className="space-y-1 text-sm text-gray-300">
                        <div>Nível: {character.nivel}</div>
                        <div>Ano: {character.anoEscolar === 1 ? '1º Ano' : 
                         character.anoEscolar === 2 ? '2º Ano' : 
                         character.anoEscolar === 3 ? '3º Ano' : 
                         character.anoEscolar === 4 ? 'Graduação' : 
                         character.anoEscolar === 5 ? 'Graduado' : `${character.anoEscolar}º Ano`}</div>
                        <div className="flex items-center gap-1">
                          <FiHeart className="text-red-400" size={12} />
                          Ferimentos: {character.ferimentos.current}/{character.ferimentos.max}
                        </div>
                        <div className="flex items-center gap-1">
                          <FiZap className="text-yellow-400" size={12} />
                          Estresse: {character.fadiga.current}/{character.fadiga.max}
                        </div>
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

            {/* Card Board Section - Mobile Responsive */}
            <section className="mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-etmos-gold mb-6 font-cinzel">Mesa de Cartas</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Campaign Owner Board - Full width on mobile, half on desktop */}
                <div 
                  className="lg:col-span-2 bg-etmos-purple/80 rounded-xl p-4 md:p-6 border-2 border-etmos-gold min-h-[200px]"
                  onDrop={(e) => handleCardDrop(e, 'gm')}
                  onDragOver={(e) => handleDragOver(e, 'gm')}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <FiStar className="text-etmos-gold" size={20} />
                    <h3 className="text-lg font-bold text-etmos-gold font-cinzel">Mestre</h3>
                    {isOwner && (
                      <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                        Você
                      </span>
                    )}
                  </div>
                  
                  {/* GM Card Area */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 min-h-[120px]">
                    {(playerBoards['gm'] || []).map((card, index) => (
                      <div key={index} className="magic-card relative group bg-etmos-dark">
                        <img src={getCardImageUrl(card)} alt={card.name} className="w-full h-full object-contain" />
                        {canRemoveCard('gm') && (
                          <button
                            onClick={() => removeCardFromBoard('gm', index)}
                            className={`absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs transition-opacity ${
                              isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <FiX size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                    {(playerBoards['gm'] || []).length === 0 && (
                      <div className="col-span-2 md:col-span-4">
                        {isMobile ? (
                          <div className="min-h-[120px] border-2 border-dashed border-etmos-gold/40 rounded-lg flex items-center justify-center text-gray-400">
                            Arraste cartas da gaveta (⭐) aqui
                          </div>
                        ) : (
                          <div className="min-h-[120px] border-2 border-dashed border-etmos-gold/40 rounded-lg flex items-center justify-center text-gray-400">
                            Arraste cartas aqui
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Player Boards - Half width on desktop, full on mobile */}
                {campaignCharacters.map((character) => {
                  const isUserCharacter = character.userId === user?.id;
                  return (
                    <div 
                      key={character.id} 
                      className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border-2 border-etmos-gold/40 min-h-[200px]"
                      onDrop={(e) => handleCardDrop(e, character.id!)}
                      onDragOver={(e) => handleDragOver(e, character.id!)}
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <FiUser className="text-etmos-gold" size={20} />
                        <h3 className="text-lg font-bold text-etmos-gold font-cinzel">{character.nome}</h3>
                        {isUserCharacter && (
                          <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                            Seu
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 min-h-[120px]">
                        {(playerBoards[character.id!] || []).map((card, index) => (
                          <div key={index} className="magic-card relative group bg-etmos-dark">
                            <img src={getCardImageUrl(card)} alt={card.name} className="w-full h-full object-contain" />
                            {canRemoveCard(character.id!) && (
                              <button
                                onClick={() => removeCardFromBoard(character.id!, index)}
                                className={`absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs transition-opacity ${
                                  isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                }`}
                              >
                                <FiX size={12} />
                              </button>
                            )}
                          </div>
                        ))}
                        {(playerBoards[character.id!] || []).length === 0 && (
                          <div className="col-span-2">
                            {isMobile ? (
                              <div className="min-h-[120px] border-2 border-dashed border-etmos-gold/40 rounded-lg flex items-center justify-center text-gray-400 text-center">
                                Arraste cartas da gaveta (⭐) aqui
                              </div>
                            ) : (
                              <div className="min-h-[120px] border-2 border-dashed border-etmos-gold/40 rounded-lg flex items-center justify-center text-gray-400">
                                Arraste cartas aqui
                              </div>
                            )}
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

      {/* Desktop Chat Drawer */}
      {!isMobile && activeDrawer === 'chat' && (
        <aside className="fixed top-16 right-0 h-[calc(100vh-64px)] w-[400px] bg-etmos-dark/90 backdrop-blur-md shadow-2xl border-l border-etmos-gold/30 z-20 flex flex-col">
          {/* Chat Header */}
          <div className="flex items-center justify-between p-4 border-b border-etmos-gold/20">
            <div className="flex items-center gap-3">
              <FiMessageCircle className="text-etmos-gold" size={22} />
              <h3 className="text-lg font-bold text-etmos-gold font-cinzel">Chat da Sessão</h3>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="icon"
                onClick={() => setActiveDrawer('cards')}
                className="text-etmos-gold hover:text-etmos-gold/80"
              >
                <FiStar size={22} />
              </Button>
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
                        {msg.timestamp instanceof Date ? msg.timestamp.toLocaleTimeString() : msg.timestamp.toDate().toLocaleTimeString()}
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
              <Button
                variant="primary"
                onClick={sendMessage}
                isDisabled={!newMessage.trim()}
                icon={<FiSend size={16} />}
              > </Button>
            </div>
          </div>
        </aside>
      )}

      {/* Desktop Magic Cards Drawer */}
      {!isMobile && activeDrawer === 'cards' && (
        <div className="fixed top-16 right-0 h-[calc(100vh-64px)] w-[400px] z-20">
          <MagicCardsDrawer
            selectedCards={cardSource === 'character' && selectedCharacterData ? new Set(selectedCharacterData.selectedCards) : new Set()}
            mode={cardSource === 'gm' && isOwner ? "master" : "campaign"}
            characters={userCharacters.filter(char => char.campaignId === id)}
            selectedCharacter={selectedCharacter || undefined}
            onCharacterSelect={handleCharacterSelect}
            isGM={isOwner}
            cardSource={cardSource}
            onCardSourceChange={setCardSource}
            onChatToggle={() => setActiveDrawer('chat')}
            campaignId={id}
            isMasterView={isMasterView}
            onMasterViewToggle={setIsMasterView}
          />
        </div>
      )}

      {/* Mobile Chat Drawer */}
      <MagicDrawer
        variant="chat"
        position="bottom"
        isOpen={showChatDrawer}
        onClose={() => setShowChatDrawer(false)}
        onToggleExpand={() => setIsChatExpanded(!isChatExpanded)}
        isExpanded={isChatExpanded}
        title="Chat da Sessão"
        icon={<FiMessageCircle />}
      >
        <div className="space-y-3 max-h-[300px] overflow-y-auto">
          {chatMessages.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <FiMessageCircle className="mx-auto mb-4 text-4xl" />
              <p>Chat vazio</p>
            </div>
          ) : (
            <>
              {chatMessages.map((msg) => (
                <div key={msg.id} className="bg-etmos-purple/60 rounded-lg p-3 border border-etmos-gold/20">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-etmos-gold text-sm">{msg.userName}</span>
                    <span className="text-xs text-gray-400">
                      {msg.timestamp instanceof Date ? msg.timestamp.toLocaleTimeString() : msg.timestamp.toDate().toLocaleTimeString()}
                    </span>
                  </div>
                  {msg.type === 'dice' || msg.type === 'private-dice' ? (
                    <div>
                      <div className="text-sm text-gray-200 mb-2">{msg.message}</div>
                      {msg.diceResult && (
                        <div className="bg-etmos-dark/40 rounded p-2 border border-etmos-gold/30">
                          <div className="text-etmos-gold font-bold text-base">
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
              <div ref={chatMessagesEndRef} />
            </>
          )}
        </div>
        
        {/* Mobile Chat Input */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-etmos-dark border-t border-etmos-gold/30">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Digite sua mensagem..."
              className="flex-1 px-3 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold text-sm"
            />
            <Button
              variant="primary"
              onClick={sendMessage}
              isDisabled={!newMessage.trim()}
              icon={<FiSend size={16} />}
            > </Button>
          </div>
        </div>
      </MagicDrawer>

      {/* Mobile Cards Drawer */}
      <MagicDrawer
        variant="cards"
        position="bottom"
        isOpen={showCardsDrawer}
        onClose={() => setShowCardsDrawer(false)}
        title="Cartas de Magia"
        icon={<FiStar />}
        showBackdrop={false}
      >
        <div className="space-y-4 pb-20">
          {/* Character Selection Dropdown */}
          {userCharacters.filter(char => char.campaignId === id).length > 0 && (
            <div className="mb-4">
              <label className="block text-sm font-bold text-etmos-gold mb-2">Personagem</label>
              <select
                value={selectedCharacter || ''}
                onChange={(e) => handleCharacterSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40 focus:border-etmos-gold transition"
              >
                <option value="">Selecione um personagem</option>
                {userCharacters.filter(char => char.campaignId === id).map((character) => (
                  <option key={character.id} value={character.id}>
                    {character.nome}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Ver como mestre Toggle - Only for campaign owners */}
          {isOwner && (
            <div className="mb-4">
              <button
                onClick={() => setIsMobileMasterView(!isMobileMasterView)}
                className={`w-full px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  isMobileMasterView
                    ? 'bg-etmos-purple text-etmos-gold border border-etmos-gold'
                    : 'bg-etmos-dark text-gray-300 border border-gray-600 hover:border-gray-400'
                }`}
              >
                {isMobileMasterView ? 'Ver como Mestre' : 'Ver como mestre'}
              </button>
            </div>
          )}

          {/* Cards organized by category in specified order */}
          {(() => {
            // If master view is enabled for owner, show all cards by category
            if (isOwner && isMobileMasterView) {
              const categories = [
                { key: 'Função', data: magicCardsData.funcoes, label: '🧩 Funções', emoji: '🧩' },
                { key: 'Objeto', data: magicCardsData.objetos, label: '🧱 Objetos', emoji: '🧱' },
                { key: 'Característica', data: magicCardsData.caracteristicas, label: '🧠 Características', emoji: '🧠' },
                { key: 'Complemento', data: magicCardsData.complementos, label: '⭐ Complementos', emoji: '⭐' }
              ];

              return (
                <div className="space-y-6">
                  {categories.map(({ key, data, label }) => (
                    <div key={key}>
                      <h4 className="text-base font-bold text-etmos-gold mb-3 flex items-center gap-2 font-cinzel">
                        <span>{label}</span>
                        <span className="text-xs text-gray-400 font-normal">({data.length})</span>
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {data.map((card) => (
                          <div
                            key={card.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', JSON.stringify(card));
                            }}
                            className="magic-card cursor-grab active:cursor-grabbing hover:scale-105 transition-transform relative bg-etmos-dark"
                            style={{ zIndex: 50 }}
                          >
                            <img src={getCardImageUrl(card)} alt={card.name} className="w-full h-full object-contain" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            // Regular character view - organize selected cards by category
            if (selectedCharacterData?.selectedCards && selectedCharacterData.selectedCards.length > 0) {
              // Get all cards and filter by selected
              const allCards = [
                ...magicCardsData.funcoes,
                ...magicCardsData.objetos, 
                ...magicCardsData.caracteristicas,
                ...magicCardsData.complementos
              ];
              
              const selectedCardObjects = selectedCharacterData.selectedCards
                .map((cardId: string) => allCards.find(card => card.id === cardId))
                .filter((card: any) => card !== undefined) as any[];

              // Organize by category in specified order
              const cardsByCategory = {
                'Função': selectedCardObjects.filter(card => card.category === 'Função'),
                'Objeto': selectedCardObjects.filter(card => card.category === 'Objeto'),
                'Característica': selectedCardObjects.filter(card => card.category === 'Característica'),
                'Complemento': selectedCardObjects.filter(card => card.category === 'Complemento')
              };

              const categories = [
                { key: 'Função', label: '🧩 Funções' },
                { key: 'Objeto', label: '🧱 Objetos' },
                { key: 'Característica', label: '🧠 Características' },
                { key: 'Complemento', label: '⭐ Complementos' }
              ];

              return (
                <div className="space-y-6">
                  {categories.map(({ key, label }) => {
                    const cards = cardsByCategory[key as keyof typeof cardsByCategory];
                    if (cards.length === 0) return null;
                    
                    return (
                      <div key={key}>
                        <h4 className="text-base font-bold text-etmos-gold mb-3 flex items-center gap-2 font-cinzel">
                          <span>{label}</span>
                          <span className="text-xs text-gray-400 font-normal">({cards.length})</span>
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          {cards.map((card, index) => (
                            <div
                              key={`${card.id}-${index}`}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/plain', JSON.stringify(card));
                              }}
                              className="magic-card cursor-grab active:cursor-grabbing hover:scale-105 transition-transform relative bg-etmos-dark"
                              style={{ zIndex: 50 }}
                            >
                              <img src={getCardImageUrl(card)} alt={card.name} className="w-full h-full object-contain" />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            }

            // No cards available message
            return (
              <div className="text-center py-8 text-gray-400">
                <FiStar className="mx-auto mb-4 text-4xl" />
                <p>Nenhuma carta disponível</p>
                {selectedCharacter ? (
                  <p className="text-sm mt-2">Este personagem não possui cartas selecionadas</p>
                ) : (
                  <p className="text-sm mt-2">Selecione um personagem primeiro</p>
                )}
              </div>
            );
          })()}
        </div>
      </MagicDrawer>

      {/* Character Selection Modal */}
      {showCharacterModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-etmos-dark rounded-xl p-4 md:p-8 w-full max-w-md shadow-lg border-2 border-etmos-gold max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg md:text-xl font-bold text-etmos-gold mb-4">Adicionar Personagem</h3>
            
            {getUnassignedCharacters().length > 0 ? (
              <div className="space-y-3 mb-6">
                <p className="text-gray-200 text-sm">
                  Escolha um personagem para adicionar a esta campanha:
                </p>
                {getUnassignedCharacters().map((character) => (
                  <Button
                    key={character.id}
                    variant="secondary"
                    onClick={() => assignCharacter(character.id!)}
                    className="w-full text-left justify-start p-4 h-auto"
                    fullWidth
                  >
                    <div className="flex items-center gap-3 w-full">
                      <FiUser className="text-etmos-gold" size={16} />
                      <div className="flex-1">
                        <div className="text-etmos-gold font-bold">{character.nome}</div>
                        <div className="text-sm text-gray-300">Nível {character.nivel} • {character.anoEscolar === 1 ? '1º Ano' : 
                       character.anoEscolar === 2 ? '2º Ano' : 
                       character.anoEscolar === 3 ? '3º Ano' : 
                       character.anoEscolar === 4 ? 'Graduação' : 
                       character.anoEscolar === 5 ? 'Graduado' : `${character.anoEscolar}º Ano`}</div>
                      </div>
                      <FiPlus className="text-green-400" size={16} />
                    </div>
                  </Button>
                ))}
              </div>
            ) : (
              <div className="mb-6 text-center">
                <div className="bg-etmos-purple/60 rounded-lg p-4 md:p-6 border border-etmos-gold/40 mb-4">
                  <FiUser className="text-gray-400 mx-auto mb-3" size={32} />
                  <p className="text-gray-200 mb-4">Você não tem personagens disponíveis</p>
                  <p className="text-sm text-gray-400">Crie um novo personagem para participar da campanha</p>
                </div>
                <Link 
                  to="/characters/new"
                  onClick={() => setShowCharacterModal(false)}
                >
                  <Button
                    variant="primary"
                    icon={<FiPlus size={16} />}
                    fullWidth={isMobile}
                  >
                    Criar Novo Personagem
                  </Button>
                </Link>
              </div>
            )}
            
            <div className="flex justify-end">
              <Button
                variant="ghost"
                onClick={() => setShowCharacterModal(false)}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Character Confirmation Modal */}
      {showRemoveModal && characterToRemove && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-etmos-dark rounded-xl p-4 md:p-8 w-full max-w-md shadow-lg border-2 border-red-500">
            <div className="text-center mb-6">
              <FiUserMinus className="text-red-400 mx-auto mb-4" size={48} />
              <h3 className="text-lg md:text-xl font-bold text-red-400 mb-2">Remover Personagem</h3>
              <p className="text-gray-200 text-sm md:text-base">
                Tem certeza que deseja remover <span className="text-etmos-gold font-bold">{characterToRemove.nome}</span> desta campanha?
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-2">
                O personagem será desvinculado da campanha, mas não será deletado.
              </p>
            </div>
            
            <div className="flex flex-col md:flex-row justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowRemoveModal(false);
                  setCharacterToRemove(null);
                }}
                fullWidth={isMobile}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                onClick={() => removeCharacterFromCampaign(characterToRemove.id!)}
                fullWidth={isMobile}
              >
                Remover
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 