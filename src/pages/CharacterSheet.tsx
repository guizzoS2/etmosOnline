import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, chatService } from '../services/firestore';
import type { Character } from '../types';
import { Timestamp } from 'firebase/firestore';
import { 
  FiHeart,
  FiZap,
  FiEye,
  FiSquare,
  FiAlertCircle,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiMinus,
  FiSettings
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

export default function CharacterSheet() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isNewCharacter, setIsNewCharacter] = useState(!id);
  const [lastSavedData, setLastSavedData] = useState<string>('');
  const [isUpdatingFromListener, setIsUpdatingFromListener] = useState(false);
  
  // Collapsible sections state
  const [conceitoCollapsed, setConceitoCollapsed] = useState(true);
  const [habilidadesCollapsed, setHabilidadesCollapsed] = useState(true);
  const [cartasCollapsed, setCartasCollapsed] = useState(true);
  
  // Character data state - Reset to clean state for new characters
  const getInitialCharacterData = (): Character => ({
    userId: user?.id || '',
    nome: '',
    anoEscolar: 1,
    idade: 16,
    nivel: 1,
    dadosEmpenho: 3,
    atributos: {
      alma: 3,
      corpo: 2,
      mente: 4
    },
    fadiga: { current: 0, max: 5, modifier: 0 },
    ferimentos: { current: 0, max: 3, modifier: 0 },
    marcosCrescimento: {
      fisico: [false, false, false, false, false],
      mental: [false, false, false, false, false],
      emocional: [false, false, false, false, false]
    },
    conceito: {
      basicos: '',
      aparencia: '',
      valores: '',
      futuro: ''
    },
    habilidades: {
      origens: '',
      praticas: '',
      teoricas: '',
      inventario: ''
    },
    selectedCards: [],
    activeCards: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  });

  const [characterData, setCharacterData] = useState<Character>(getInitialCharacterData());
  const [diceResults, setDiceResults] = useState<any[]>([]);
  
  // Track manually removed Complemento cards to prevent them from being re-added automatically
  const [manuallyRemovedComplementos, setManuallyRemovedComplementos] = useState<Set<string>>(new Set());
  
  // Track if current user is viewing as campaign owner (read-only mode)
  const [isViewingAsCampaignOwner, setIsViewingAsCampaignOwner] = useState(false);
  
  // Private roll toggle
  const [isPrivateRoll, setIsPrivateRoll] = useState(false);
  
  // Custom dice roller state
  const [customDiceBonus, setCustomDiceBonus] = useState(0);
  
  // Campaign info for chat integration
  const [campaignInfo, setCampaignInfo] = useState<{id: string, gmId: string} | null>(null);

  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [thresholdType, setThresholdType] = useState<'ferimentos' | 'estresse'>('ferimentos');
  const [thresholdModifier, setThresholdModifier] = useState(0);

  // Calculate max values based on attributes and modifiers
  const calculateMaxFerimentos = (corpoValue: number, modifier: number = 0) => {
    return 4 + Math.floor(corpoValue / 2) + modifier;
  };

  const calculateMaxEstresse = (almaValue: number, modifier: number = 0) => {
    return 4 + almaValue + modifier;
  };

  // Get stress condition based on current vs max
  const getEstresseCondition = (current: number, max: number) => {
    if (current <= max) return { text: 'Saudável', color: 'text-green-400' };
    const over = current - max;
    if (over <= 5) return { text: 'Cansado', color: 'text-yellow-400' };
    if (over <= 8) return { text: 'Exausto', color: 'text-orange-400' };
    return { text: 'Esgotado', color: 'text-red-400' };
  };

  // Auto-update max values when attributes change
  useEffect(() => {
    if (characterData.atributos) {
      const newMaxFerimentos = calculateMaxFerimentos(
        characterData.atributos.corpo,
        characterData.ferimentos.modifier
      );
      const newMaxEstresse = calculateMaxEstresse(
        characterData.atributos.alma,
        characterData.fadiga.modifier
      );
      
      setCharacterData(prev => ({
        ...prev,
        ferimentos: { ...prev.ferimentos, max: newMaxFerimentos },
        fadiga: { ...prev.fadiga, max: newMaxEstresse }
      }));
    }
  }, [characterData.atributos.corpo, characterData.atributos.alma, characterData.ferimentos.modifier, characterData.fadiga.modifier]);

  // Auto-update level-based Complemento cards when level changes
  useEffect(() => {
    const getUnlockedComplementoCards = (level: number) => {
      return magicCardsData.complementos
        .filter(card => card.requiredLevel <= level)
        .map(card => card.id);
    };

    // Get currently unlocked cards for this level
    const unlockedCards = getUnlockedComplementoCards(characterData.nivel);
    
    // Get current selected cards separated by type
    const currentNonComplementoCards = characterData.selectedCards.filter(cardId => 
      !magicCardsData.complementos.some(comp => comp.id === cardId)
    );
    
    const currentComplementoCards = characterData.selectedCards.filter(cardId => 
      magicCardsData.complementos.some(comp => comp.id === cardId)
    );
    
    // Determine which complemento cards should be added or removed
    // Only add cards that are unlocked AND have not been manually removed
    const cardsToAdd = unlockedCards.filter(cardId => 
      !currentComplementoCards.includes(cardId) && 
      !manuallyRemovedComplementos.has(cardId)
    );
    
    // Remove cards that are no longer valid for current level
    const cardsToRemove = currentComplementoCards.filter(cardId => !unlockedCards.includes(cardId));
    
    // Only update if there are actual changes needed
    if (cardsToAdd.length > 0 || cardsToRemove.length > 0) {
      // Create updated selected cards list:
      // 1. Keep non-complemento cards
      // 2. Remove complemento cards that are no longer valid for current level
      // 3. Add new complemento cards that are now unlocked (and not manually removed)
      const updatedSelectedCards = [
        ...currentNonComplementoCards,
        ...currentComplementoCards.filter(cardId => unlockedCards.includes(cardId)),
        ...cardsToAdd
      ];
      
      // Remove duplicates (just in case)
      const uniqueSelectedCards = [...new Set(updatedSelectedCards)];
      
      // When level decreases, clear manually removed flags for cards that are no longer available
      if (cardsToRemove.length > 0) {
        setManuallyRemovedComplementos(prev => {
          const updated = new Set(prev);
          cardsToRemove.forEach(cardId => updated.delete(cardId));
          return updated;
        });
      }
      
      console.log('🎯 Level-based Complemento sync:', {
        level: characterData.nivel,
        unlockedCards,
        cardsToAdd,
        cardsToRemove,
        manuallyRemoved: Array.from(manuallyRemovedComplementos),
        before: characterData.selectedCards.length,
        after: uniqueSelectedCards.length
      });
      
      setCharacterData(prev => ({
        ...prev,
        selectedCards: uniqueSelectedCards
      }));
    }
  }, [characterData.nivel, manuallyRemovedComplementos]);

  // Load campaign information if character is in a campaign
  useEffect(() => {
    const loadCampaignInfo = async () => {
      if (characterData.campaignId) {
        try {
          const campaign = await campaignService.getById(characterData.campaignId);
          if (campaign) {
            setCampaignInfo({
              id: campaign.id!,
              gmId: campaign.gmId
            });
          }
        } catch (error) {
          console.error('Error loading campaign info:', error);
        }
      } else {
        setCampaignInfo(null);
      }
    };

    loadCampaignInfo();
  }, [characterData.campaignId]);

  // Helper function to create comparable data string
  const createComparableDataString = (data: Character, cards: Set<string>, active: any[]) => {
    const comparableData = {
      userId: data.userId,
      nome: data.nome,
      anoEscolar: data.anoEscolar,
      idade: data.idade,
      nivel: data.nivel,
      dadosEmpenho: data.dadosEmpenho,
      atributos: data.atributos,
      fadiga: data.fadiga,
      ferimentos: data.ferimentos,
      marcosCrescimento: data.marcosCrescimento,
      conceito: data.conceito,
      habilidades: data.habilidades,
      selectedCards: Array.from(cards).sort(), // Sort to ensure consistent comparison
      activeCards: active
    };
    return JSON.stringify(comparableData);
  };

  // Load character data
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadCharacter = async () => {
      try {
        setLoading(true);
        setError(null);

        if (id) {
          // Load existing character
          const character = await characterService.getById(id);
          if (character) {
            // Check if user has permission to view this character
            const isOwner = character.userId === user.id;
            let isCampaignOwner = false;
            
            // If not the character owner, check if user is the campaign owner
            if (!isOwner && character.campaignId) {
              try {
                const campaign = await campaignService.getById(character.campaignId);
                isCampaignOwner = campaign?.gmId === user.id;
              } catch (error) {
                console.error('Error checking campaign ownership:', error);
              }
            }
            
            if (!isOwner && !isCampaignOwner) {
              setError('Você não tem permissão para visualizar este personagem');
              return;
            }
            
            // Set read-only mode if viewing as campaign owner
            setIsViewingAsCampaignOwner(isCampaignOwner && !isOwner);
            
            setCharacterData(character);
            setIsNewCharacter(false);
            
            // Set initial lastSavedData
            const initialDataString = createComparableDataString(character, new Set(character.selectedCards), character.activeCards);
            setLastSavedData(initialDataString);
          } else {
            // If character not found and we're not creating a new one, show error
            if (!isNewCharacter) {
              setError('Personagem não encontrado');
            }
          }
        } else {
          // New character - initialize with user ID
          setCharacterData(prev => ({
            ...prev,
            userId: user.id
          }));
          setIsNewCharacter(true);
        }
      } catch (err) {
        console.error('Error loading character:', err);
        setError('Erro ao carregar personagem');
      } finally {
        setLoading(false);
      }
    };

    loadCharacter();

    // Set up real-time updates if we have an ID
    let unsubscribe: (() => void) | undefined;
    if (id) {
      unsubscribe = characterService.onCharacterChange(id, (character) => {
        if (character) {
          console.log('📡 REAL-TIME UPDATE - Received character data');
          
          // Set flag to prevent auto-save during this update
          setIsUpdatingFromListener(true);
          
          setCharacterData(character);
          setIsNewCharacter(false);
          
          // Update lastSavedData to match the incoming data
          const incomingDataString = createComparableDataString(character, new Set(character.selectedCards), character.activeCards);
          setLastSavedData(incomingDataString);
          
          // Reset flag after a short delay
          setTimeout(() => {
            setIsUpdatingFromListener(false);
          }, 100);
        }
      });
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [id, user, navigate, isNewCharacter]);

  // Auto-save on changes - only for existing characters and only when data actually changes
  useEffect(() => {
    console.log('🔍 AUTO-SAVE EFFECT - Checking conditions:', {
      isNewCharacter,
      saveStatus,
      hasName: !!characterData.nome.trim(),
      characterName: characterData.nome,
      isUpdatingFromListener
    });

    if (isNewCharacter || saveStatus === 'saving' || !characterData.nome.trim() || isUpdatingFromListener) {
      console.log('⏭️ AUTO-SAVE EFFECT - Skipping save due to conditions');
      return;
    }

    // Create comparable data string
    const currentDataString = createComparableDataString(characterData, new Set(characterData.selectedCards), characterData.activeCards);

    console.log('🔍 AUTO-SAVE EFFECT - Comparing data:', {
      currentDataLength: currentDataString.length,
      lastSavedDataLength: lastSavedData.length,
      dataChanged: currentDataString !== lastSavedData,
      timestamp: new Date().toISOString()
    });

    // Only save if data has actually changed
    if (currentDataString !== lastSavedData) {
      console.log('⏰ AUTO-SAVE EFFECT - Data changed, setting timeout for save');
      
      const timeoutId = setTimeout(() => {
        console.log('💾 AUTO-SAVE EFFECT - Executing auto-save now');
        updateCharacter();
        setLastSavedData(currentDataString);
      }, 2000);

      return () => {
        console.log('🚫 AUTO-SAVE EFFECT - Clearing timeout');
        clearTimeout(timeoutId);
      };
    } else {
      console.log('✅ AUTO-SAVE EFFECT - No changes detected, skipping save');
    }
  }, [characterData, isNewCharacter, saveStatus, lastSavedData, isUpdatingFromListener]);



  // Update existing character
  const updateCharacter = async () => {
    console.log('💾 UPDATE CHARACTER - Starting update process');
    
    if (!id || !user) {
      console.log('❌ UPDATE CHARACTER - Missing ID or user');
      return;
    }

    try {
      setSaveStatus('saving');
      
      const characterToUpdate = {
        ...characterData,
        updatedAt: Timestamp.now()
      };

      console.log('🔥 UPDATE CHARACTER - About to call characterService.update');
      await characterService.update(id, characterToUpdate);
      console.log('✅ UPDATE CHARACTER - Update completed successfully');
      
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error('❌ UPDATE CHARACTER - Error:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  // Helper functions
  const toggleCard = (cardId: string) => {
    const newSelected = new Set(characterData.selectedCards);
    const isComplementoCard = magicCardsData.complementos.some(comp => comp.id === cardId);
    
    if (newSelected.has(cardId)) {
      newSelected.delete(cardId);
      
      // If removing a Complemento card, track it as manually removed
      // so it won't be re-added automatically by level sync
      if (isComplementoCard) {
        const card = magicCardsData.complementos.find(comp => comp.id === cardId);
        if (card && card.requiredLevel <= characterData.nivel) {
          setManuallyRemovedComplementos(prev => new Set([...prev, cardId]));
          console.log('🚫 Complemento card manually removed:', cardId);
        }
      }
    } else {
      newSelected.add(cardId);
      
      // If adding a previously manually removed Complemento card, 
      // remove it from the manually removed set
      if (isComplementoCard && manuallyRemovedComplementos.has(cardId)) {
        setManuallyRemovedComplementos(prev => {
          const updated = new Set(prev);
          updated.delete(cardId);
          return updated;
        });
        console.log('✅ Complemento card manually re-added:', cardId);
      }
    }
    
    setCharacterData(prev => ({
      ...prev,
      selectedCards: Array.from(newSelected)
    }));
  };

  const rollDice = async (attributeName: string, attributeValue: number) => {
    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + attributeValue;
    
    const result = {
      id: Date.now(),
      attribute: attributeName,
      dice1,
      dice2,
      attributeValue,
      total,
      timestamp: new Date().toLocaleTimeString()
    };
    
    // Add to local results
    setDiceResults(prev => [result, ...prev.slice(0, 4)]);
    
    // Send to campaign chat if character is in a campaign
    if (campaignInfo) {
      try {
        // Format message to show both character name and player name
        const playerName = user!.displayName || 'Jogador';
        const characterName = characterData.nome || 'Personagem';
        const messageText = `${playerName} (${characterName}) rolou ${attributeName}`;
        
        console.log('🎲 Sending dice roll to chat:', {
          messageText,
          isPrivateRoll,
          campaignId: campaignInfo.id
        });
        
        // Build message object conditionally
        const messageData: any = {
          userId: user!.id,
          userName: playerName,
          message: messageText,
          type: isPrivateRoll ? 'private-dice' : 'dice',
          diceResult: {
            dice1,
            dice2,
            bonus: attributeValue,
            total,
            attribute: attributeName
          },
          isPrivate: isPrivateRoll
        };
        
        // Only add targetUserId for private rolls
        if (isPrivateRoll) {
          messageData.targetUserId = campaignInfo.gmId;
        }
        
        await chatService.sendMessage(campaignInfo.id, messageData);
        
        console.log('✅ Dice roll sent successfully');
      } catch (error) {
        console.error('Error sending dice roll to campaign chat:', error);
      }
    }
  };

  // Custom dice roll function
  const rollCustomDice = async () => {
    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + customDiceBonus;
    
    const result = {
      id: Date.now(),
      attribute: `2d6 + ${customDiceBonus}`,
      dice1,
      dice2,
      attributeValue: customDiceBonus,
      total,
      timestamp: new Date().toLocaleTimeString()
    };
    
    // Add to local results
    setDiceResults(prev => [result, ...prev.slice(0, 4)]);
    
    // Send to campaign chat if character is in a campaign
    if (campaignInfo) {
      try {
        // Format message to show both character name and player name
        const playerName = user!.displayName || 'Jogador';
        const characterName = characterData.nome || 'Personagem';
        const messageText = `${playerName} (${characterName}) rolou dados customizados (2d6 + ${customDiceBonus})`;
        
        console.log('🎲 Sending custom dice roll to chat:', {
          messageText,
          isPrivateRoll,
          campaignId: campaignInfo.id
        });
        
        // Build message object conditionally
        const messageData: any = {
          userId: user!.id,
          userName: playerName,
          message: messageText,
          type: isPrivateRoll ? 'private-dice' : 'dice',
          diceResult: {
            dice1,
            dice2,
            bonus: customDiceBonus,
            total,
            attribute: `2d6 + ${customDiceBonus}`
          },
          isPrivate: isPrivateRoll
        };
        
        // Only add targetUserId for private rolls
        if (isPrivateRoll) {
          messageData.targetUserId = campaignInfo.gmId;
        }
        
        await chatService.sendMessage(campaignInfo.id, messageData);
        
        console.log('✅ Custom dice roll sent successfully');
      } catch (error) {
        console.error('Error sending custom dice roll to campaign chat:', error);
      }
    }
  };

  const AttributeCounter = ({ value, max = 6, onChange }: { value: number; max?: number; onChange: (value: number) => void }) => (
    <div className="flex gap-2 md:gap-1 justify-center">
      {[...Array(max)].map((_, i) => (
        <button
          key={i}
          onClick={() => onChange(i + 1 === value ? i : i + 1)}
          className={`w-8 h-8 md:w-6 md:h-6 border-2 border-etmos-gold rounded ${
            i < value ? 'bg-etmos-gold' : 'bg-transparent'
          } hover:bg-etmos-gold/50 transition touch-manipulation`}
        />
      ))}
    </div>
  );

  const CheckboxCounter = ({ value, max = 5, onChange }: { value: number; max?: number; onChange: (value: number) => void }) => (
    <div className="flex gap-1">
      {[...Array(max)].map((_, i) => (
        <button
          key={i}
          onClick={() => onChange(i + 1 === value ? i : i + 1)}
          className={`w-6 h-6 border-2 border-etmos-gold rounded ${
            i < value ? 'bg-etmos-gold' : 'bg-transparent'
          } hover:bg-etmos-gold/50 transition`}
        />
      ))}
    </div>
  );

  // Helper functions for stat bars
  const incrementValue = (type: 'estresse' | 'ferimentos') => {
    setCharacterData(prev => {
      const currentField = type === 'estresse' ? 'fadiga' : 'ferimentos';
      const current = prev[currentField].current;
      const max = prev[currentField].max;
      
      // For ferimentos, don't allow going over max
      if (type === 'ferimentos' && current >= max) {
        return prev;
      }
      
      return {
        ...prev,
        [currentField]: {
          ...prev[currentField],
          current: current + 1
        }
      };
    });
  };

  const decrementValue = (type: 'estresse' | 'ferimentos') => {
    setCharacterData(prev => {
      const currentField = type === 'estresse' ? 'fadiga' : 'ferimentos';
      const current = prev[currentField].current;
      
      return {
        ...prev,
        [currentField]: {
          ...prev[currentField],
          current: Math.max(0, current - 1)
        }
      };
    });
  };

  // Stat Bar Component
  const StatBar = ({ 
    type, 
    current, 
    max, 
    label, 
    color,
    condition 
  }: { 
    type: 'estresse' | 'ferimentos';
    current: number;
    max: number;
    label: string;
    color: string;
    condition?: { text: string; color: string };
  }) => {
    // For visual display, cap at 100% for both types
    const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;
    const isOverMax = current > max;
    
    // Check if buttons should be disabled
    const isDecrementDisabled = current <= 0;
    const isIncrementDisabled = type === 'ferimentos' && current >= max;

    return (
      <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
          <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
            {type === 'ferimentos' ? <FiHeart className="text-red-400" /> : <FiZap className="text-yellow-400" />}
            {label}
            <button
              onClick={() => openThresholdModal(type)}
              className="ml-2 p-2 md:p-1 text-etmos-gold hover:text-etmos-gold/80 rounded-full hover:bg-etmos-gold/20 transition-colors min-w-[2rem] min-h-[2rem] md:min-w-[1.5rem] md:min-h-[1.5rem]"
              title={`Modificar ${type === 'ferimentos' ? 'Ferimentos' : 'Estresse'}`}
            >
              <FiSettings size={16} />
            </button>
          </h3>
          {condition && (
            <span className={`text-sm font-semibold ${condition.color} text-center`}>
              {condition.text}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-3 md:gap-4">
          {/* Decrement Button */}
          <button
            onClick={() => decrementValue(type)}
            className={`w-10 h-10 md:w-8 md:h-8 rounded-full flex items-center justify-center transition font-bold touch-manipulation ${
              isDecrementDisabled 
                ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
            }`}
            disabled={isDecrementDisabled}
          >
            <FiMinus size={18} />
          </button>

          {/* Progress Bar */}
          <div className="flex-1 relative">
            <div className="w-full h-10 md:h-8 bg-etmos-dark rounded-lg border border-etmos-gold/40 overflow-hidden">
              {/* Main fill */}
              <div 
                className={`h-full ${color} transition-all duration-300 relative`}
                style={{ width: `${percentage}%` }}
              />
              {/* Current value display */}
              <div className="absolute inset-0 flex items-center justify-center h-full">
                <div className="flex items-center justify-center h-full">
                  <span className={`font-bold text-base md:text-sm drop-shadow-lg ${
                    isOverMax ? 'text-red-200' : 'text-white'
                  }`}>
                    {current}/{max}
                    {isOverMax && type === 'estresse' && (
                      <span className="text-red-300 ml-1">!</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
            {/* Formula display */}
            <div className="text-xs text-gray-500 mt-1 text-center">
              {type === 'estresse' 
                ? `Máximo = 4 + Alma (${4} + ${characterData.atributos.alma})`
                : `Máximo = 4 + Corpo÷2 (${4} + ${Math.floor(characterData.atributos.corpo / 2)})`
              }
            </div>
          </div>

          {/* Increment Button */}
          <button
            onClick={() => incrementValue(type)}
            className={`w-10 h-10 md:w-8 md:h-8 rounded-full flex items-center justify-center transition font-bold touch-manipulation ${
              isIncrementDisabled 
                ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
            }`}
            disabled={isIncrementDisabled}
          >
            <FiPlus size={18} />
          </button>
        </div>
      </div>
    );
  };

  const openThresholdModal = (type: 'ferimentos' | 'estresse') => {
    setThresholdType(type);
    // Ensure we have a valid number by using || 0
    const currentModifier = type === 'ferimentos' 
      ? (characterData.ferimentos.modifier || 0)
      : (characterData.fadiga.modifier || 0);
    setThresholdModifier(currentModifier);
    setShowThresholdModal(true);
  };

  const applyThresholdModifier = () => {
    setCharacterData(prev => {
      const field = thresholdType === 'ferimentos' ? 'ferimentos' : 'fadiga';
      const baseMax = thresholdType === 'ferimentos' 
        ? calculateMaxFerimentos(prev.atributos.corpo, thresholdModifier)
        : calculateMaxEstresse(prev.atributos.alma, thresholdModifier);
      
      return {
        ...prev,
        [field]: {
          ...prev[field],
          max: baseMax,
          modifier: thresholdModifier,
          // Keep the current value unchanged
          current: prev[field].current
        }
      };
    });
    setShowThresholdModal(false);
  };

  // Add this after other useEffects
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-etmos-gold mx-auto mb-4"></div>
          <p className="text-etmos-gold">
            {isNewCharacter && saveStatus === 'saving' ? 'Criando personagem...' : 'Carregando personagem...'}
          </p>
        </div>
      </div>
    );
  }

  if (error && !isNewCharacter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="text-red-500 text-4xl mx-auto mb-4" />
          <p className="text-red-500 mb-4">{error}</p>
          <Link to="/" className="text-etmos-gold hover:underline">
            Voltar para a página inicial
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white font-sans">
      <Header 
        title={isNewCharacter ? 'Novo Personagem' : characterData.nome}
        backButtonLink="/dashboard"
      />
      
      {/* Main Content */}
      <div className="pt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-8">
          {/* Read-only mode indicator for campaign owners */}
          {isViewingAsCampaignOwner && (
            <div className="mb-6 p-4 bg-blue-600/20 border border-blue-400/40 rounded-xl">
              <div className="flex items-center gap-3">
                <FiEye className="text-blue-400" size={20} />
                <div>
                  <p className="text-blue-200 font-semibold">Visualizando como Mestre</p>
                  <p className="text-blue-300 text-sm">Você está visualizando a ficha de personagem em modo somente leitura.</p>
                </div>
              </div>
            </div>
          )}
          
          {/* Informações Gerais */}
          <section className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-etmos-gold mb-4 md:mb-6 font-cinzel">Informações Gerais</h2>
            <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">Nome</label>
                  <input
                    type="text"
                    value={characterData.nome}
                    onChange={(e) => setCharacterData(prev => ({ ...prev, nome: e.target.value }))}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    className={`w-full px-4 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold text-base md:text-sm ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">Ano Escolar</label>
                  <select
                    value={characterData.anoEscolar}
                    onChange={(e) => setCharacterData(prev => ({ ...prev, anoEscolar: parseInt(e.target.value) }))}
                    disabled={isViewingAsCampaignOwner}
                    className={`w-full px-4 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold text-base md:text-sm ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                  >
                    <option value={1}>1º Ano</option>
                    <option value={2}>2º Ano</option>
                    <option value={3}>3º Ano</option>
                    <option value={4}>Graduação</option>
                    <option value={5}>Graduado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">Idade</label>
                  <input
                    type="number"
                    value={characterData.idade}
                    onChange={(e) => setCharacterData(prev => ({ ...prev, idade: parseInt(e.target.value) }))}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    className={`w-full px-4 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold text-base md:text-sm ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">Nível</label>
                  <input
                    type="number"
                    value={characterData.nivel}
                    onChange={(e) => setCharacterData(prev => ({ ...prev, nivel: parseInt(e.target.value) }))}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    className={`w-full px-4 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold text-base md:text-sm ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-etmos-gold mb-2">Dados de Empenho</label>
                  <input
                    type="number"
                    value={characterData.dadosEmpenho}
                    onChange={(e) => setCharacterData(prev => ({ ...prev, dadosEmpenho: parseInt(e.target.value) }))}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    className={`w-full px-4 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold text-base md:text-sm ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                  />
                </div>
              </div>
              
              {/* Campaign Status and Private Roll Toggle */}
              {campaignInfo && (
                <div className="border-t border-etmos-gold/20 pt-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                      <span className="text-sm bg-green-600 text-white px-3 py-2 rounded-full font-bold text-center">
                        Em Campanha
                      </span>
                      <span className="text-sm text-gray-300 text-center md:text-left">
                        Dados rolados aparecerão no chat da campanha
                      </span>
                    </div>
                    
                    {/* Private Roll Toggle */}
                    <div className="flex items-center gap-2 p-3 md:p-2 bg-etmos-dark/40 rounded-lg">
                      <input
                        type="checkbox"
                        id="private-roll-toggle"
                        checked={isPrivateRoll}
                        onChange={(e) => setIsPrivateRoll(e.target.checked)}
                        className="w-5 h-5 md:w-4 md:h-4 rounded border-2 border-etmos-gold accent-etmos-gold"
                      />
                      <label htmlFor="private-roll-toggle" className="text-sm text-gray-300 flex items-center gap-1 cursor-pointer">
                        <FiEye size={16} />
                        Rolagens privadas (só GM vê)
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Atributos */}
          <section className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-etmos-gold mb-4 md:mb-6 font-cinzel">Atributos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
                    <FiHeart className="text-red-400" /> Alma
                  </h3>
                  <button
                    onClick={() => rollDice('Alma', characterData.atributos.alma)}
                    className="p-3 md:p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition min-w-[3rem] min-h-[3rem] md:min-w-[2.5rem] md:min-h-[2.5rem]"
                    title="Rolar dados para Alma"
                  >
                    <FiSquare size={20} />
                  </button>
                </div>
                <AttributeCounter
                  value={characterData.atributos.alma}
                  onChange={(value: number) => setCharacterData(prev => ({
                    ...prev,
                    atributos: { ...prev.atributos, alma: value }
                  }))}
                />
              </div>
              <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
                    <FiZap className="text-yellow-400" /> Corpo
                  </h3>
                  <button
                    onClick={() => rollDice('Corpo', characterData.atributos.corpo)}
                    className="p-3 md:p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition min-w-[3rem] min-h-[3rem] md:min-w-[2.5rem] md:min-h-[2.5rem]"
                    title="Rolar dados para Corpo"
                  >
                    <FiSquare size={20} />
                  </button>
                </div>
                <AttributeCounter
                  value={characterData.atributos.corpo}
                  onChange={(value: number) => setCharacterData(prev => ({
                    ...prev,
                    atributos: { ...prev.atributos, corpo: value }
                  }))}
                />
              </div>
              <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
                    <FiEye className="text-blue-400" /> Mente
                  </h3>
                  <button
                    onClick={() => rollDice('Mente', characterData.atributos.mente)}
                    className="p-3 md:p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition min-w-[3rem] min-h-[3rem] md:min-w-[2.5rem] md:min-h-[2.5rem]"
                    title="Rolar dados para Mente"
                  >
                    <FiSquare size={20} />
                  </button>
                </div>
                <AttributeCounter
                  value={characterData.atributos.mente}
                  onChange={(value: number) => setCharacterData(prev => ({
                    ...prev,
                    atributos: { ...prev.atributos, mente: value }
                  }))}
                />
              </div>
            </div>
          </section>

          {/* Estado de Fadiga e Ferimentos */}
          <section className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-etmos-gold mb-4 md:mb-6 font-cinzel">Estado</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <StatBar
                type="estresse"
                current={characterData.fadiga.current}
                max={calculateMaxEstresse(characterData.atributos.alma, characterData.fadiga.modifier)}
                label="Estresse"
                color="bg-yellow-500"
                condition={getEstresseCondition(characterData.fadiga.current, calculateMaxEstresse(characterData.atributos.alma, characterData.fadiga.modifier))}
              />
              <StatBar
                type="ferimentos"
                current={characterData.ferimentos.current}
                max={calculateMaxFerimentos(characterData.atributos.corpo, characterData.ferimentos.modifier)}
                label="Ferimentos"
                color="bg-red-500"
              />
            </div>
          </section>

          {/* Custom Dice Roller */}
          <section className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-etmos-gold mb-4 md:mb-6 font-cinzel">Rolagem de Dados Customizada</h2>
            <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Dice Configuration */}
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4">Configuração</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-etmos-gold mb-2">Tipo de Dado</label>
                      <div className="w-full px-4 py-3 md:py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 text-center font-bold">
                        2d6
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-etmos-gold mb-2">Modificador</label>
                      <input
                        type="number"
                        value={customDiceBonus}
                        onChange={(e) => setCustomDiceBonus(parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-3 md:py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:border-etmos-gold transition text-base md:text-sm"
                        placeholder="±0"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Roll Button */}
                <div className="flex flex-col justify-center items-center lg:min-w-[200px]">
                  <div className="text-center mb-4">
                    <div className="text-sm text-gray-400 mb-2">Fórmula:</div>
                    <div className="text-lg font-bold text-etmos-gold">
                      2d6{customDiceBonus !== 0 && (customDiceBonus > 0 ? ` +${customDiceBonus}` : ` ${customDiceBonus}`)}
                    </div>
                  </div>
                  <button
                    onClick={rollCustomDice}
                    className="w-full px-6 py-4 bg-gradient-to-r from-etmos-gold to-yellow-500 text-etmos-dark rounded-xl font-bold text-lg hover:from-yellow-500 hover:to-etmos-gold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-3 min-h-[3.5rem]"
                  >
                    <FiSquare size={24} />
                    ROLAR DADOS
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Marcos de Crescimento */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-cinzel">Marcos de Crescimento</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Físico</h3>
                <CheckboxCounter
                  value={characterData.marcosCrescimento.fisico.filter(Boolean).length}
                  max={5}
                  onChange={(value: number) => setCharacterData(prev => ({
                    ...prev,
                    marcosCrescimento: { ...prev.marcosCrescimento, fisico: Array(5).fill(false).map((_, i) => i < value) }
                  }))}
                />
              </div>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Mental</h3>
                <CheckboxCounter
                  value={characterData.marcosCrescimento.mental.filter(Boolean).length}
                  max={5}
                  onChange={(value: number) => setCharacterData(prev => ({
                    ...prev,
                    marcosCrescimento: { ...prev.marcosCrescimento, mental: Array(5).fill(false).map((_, i) => i < value) }
                  }))}
                />
              </div>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Emocional</h3>
                <CheckboxCounter
                  value={characterData.marcosCrescimento.emocional.filter(Boolean).length}
                  max={5}
                  onChange={(value: number) => setCharacterData(prev => ({
                    ...prev,
                    marcosCrescimento: { ...prev.marcosCrescimento, emocional: Array(5).fill(false).map((_, i) => i < value) }
                  }))}
                />
              </div>
            </div>
          </section>

          {/* Conceito */}
          <section className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-etmos-gold font-cinzel">Conceito</h2>
              <button
                onClick={() => setConceitoCollapsed(!conceitoCollapsed)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-etmos-purple/40 text-etmos-gold hover:bg-etmos-purple/60 transition text-sm"
              >
                {conceitoCollapsed ? (
                  <>
                    <span>Expandir</span>
                    <FiChevronDown size={14} />
                  </>
                ) : (
                  <>
                    <span>Minimizar</span>
                    <FiChevronUp size={14} />
                  </>
                )}
              </button>
            </div>
            
            {!conceitoCollapsed && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Básicos</h3>
                  <textarea
                    value={characterData.conceito.basicos}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, basicos: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Descreva os aspectos básicos do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Aparência</h3>
                  <textarea
                    value={characterData.conceito.aparencia}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, aparencia: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Descreva a aparência do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Valores e Comportamento</h3>
                  <textarea
                    value={characterData.conceito.valores}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, valores: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Descreva valores e comportamentos..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Futuro</h3>
                  <textarea
                    value={characterData.conceito.futuro}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, futuro: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Descreva os planos futuros do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Habilidades e Inventário */}
          <section className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-etmos-gold font-cinzel">Habilidades e Inventário</h2>
              <button
                onClick={() => setHabilidadesCollapsed(!habilidadesCollapsed)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-etmos-purple/40 text-etmos-gold hover:bg-etmos-purple/60 transition text-sm"
              >
                {habilidadesCollapsed ? (
                  <>
                    <span>Expandir</span>
                    <FiChevronDown size={14} />
                  </>
                ) : (
                  <>
                    <span>Minimizar</span>
                    <FiChevronUp size={14} />
                  </>
                )}
              </button>
            </div>
            
            {!habilidadesCollapsed && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Origens</h3>
                  <textarea
                    value={characterData.habilidades.origens}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, origens: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Liste as origens e background do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Habilidades Práticas</h3>
                  <textarea
                    value={characterData.habilidades.praticas}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, praticas: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Liste as habilidades práticas do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Habilidades Teóricas</h3>
                  <textarea
                    value={characterData.habilidades.teoricas}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, teoricas: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Liste as habilidades teóricas do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">Inventário</h3>
                  <textarea
                    value={characterData.habilidades.inventario}
                    onChange={(e) => {
                      setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, inventario: e.target.value }
                      }));
                      // Auto-resize textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.max(80, e.target.scrollHeight) + 'px';
                    }}
                    disabled={isViewingAsCampaignOwner}
                    readOnly={isViewingAsCampaignOwner}
                    placeholder="Liste os itens do inventário do personagem..."
                    className={`w-full px-3 py-3 md:py-2 rounded-lg text-white border focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none overflow-hidden transition-all duration-200 ${
                      isViewingAsCampaignOwner 
                        ? 'bg-gray-700 border-gray-500 cursor-not-allowed' 
                        : 'bg-etmos-dark border-etmos-gold/40'
                    }`}
                    style={{ minHeight: '80px' }}
                    ref={(textarea) => {
                      if (textarea) {
                        textarea.style.height = 'auto';
                        textarea.style.height = Math.max(80, textarea.scrollHeight) + 'px';
                      }
                    }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Cartas Mágicas */}
          <section className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-etmos-gold font-cinzel">Partículas Mágicas</h2>
              <button
                onClick={() => setCartasCollapsed(!cartasCollapsed)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-etmos-purple/40 text-etmos-gold hover:bg-etmos-purple/60 transition text-sm"
              >
                {cartasCollapsed ? (
                  <>
                    <span>Expandir</span>
                    <FiChevronDown size={14} />
                  </>
                ) : (
                  <>
                    <span>Minimizar</span>
                    <FiChevronUp size={14} />
                  </>
                )}
              </button>
            </div>
            
            {!cartasCollapsed && (
              <>
                {/* Card Selection Info */}
                <div className="mb-6 p-4 bg-etmos-dark/40 rounded-xl border border-etmos-gold/20">
                  <h3 className="text-lg font-bold text-etmos-gold mb-2 flex items-center gap-2 font-cinzel">
                    📋 Selecionar Partículas
                  </h3>
                  <p className="text-sm text-gray-300">
                    Selecione as Partículas que seu personagem domina. 
                    <span className="text-etmos-gold font-semibold ml-1">
                      {characterData.selectedCards.length} Partículas selecionadas
                    </span>
                  </p>
                </div>
                
                {/* Funções */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2 font-cinzel">
                    🧩 Funções
                  </h3>
                  <div className="bg-gradient-to-br from-etmos-purple/60 to-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40 shadow-lg">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {magicCardsData.funcoes.map((card) => (
                        <label 
                          key={card.id} 
                          className={`group relative overflow-hidden rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                            characterData.selectedCards.includes(card.id)
                              ? 'border-etmos-gold bg-gradient-to-br from-etmos-gold/20 to-etmos-gold/10 shadow-md shadow-etmos-gold/20' 
                              : 'border-etmos-gold/30 bg-gradient-to-br from-etmos-dark/60 to-etmos-dark/40 hover:border-etmos-gold/60 hover:shadow-md'
                          }`}
                        >
                          <div className="p-3 flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={characterData.selectedCards.includes(card.id)}
                              onChange={() => toggleCard(card.id)}
                              className="w-4 h-4 rounded border-2 border-etmos-gold bg-transparent checked:bg-etmos-gold focus:ring-etmos-gold"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold text-white group-hover:text-etmos-gold transition-colors truncate">
                                {card.name}
                              </div>
                              <div className="text-xs text-gray-400 font-mono">
                                ({card.abbr})
                              </div>
                            </div>
                          </div>
                          {characterData.selectedCards.includes(card.id) && (
                            <div className="absolute top-1 right-1 w-2 h-2 bg-etmos-gold rounded-full"></div>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Objetos */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2 font-cinzel">
                    🧱 Objetos
                  </h3>
                  <div className="bg-gradient-to-br from-etmos-purple/60 to-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40 shadow-lg">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {magicCardsData.objetos.map((card) => (
                        <label 
                          key={card.id} 
                          className={`group relative overflow-hidden rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                            characterData.selectedCards.includes(card.id)
                              ? 'border-etmos-gold bg-gradient-to-br from-etmos-gold/20 to-etmos-gold/10 shadow-md shadow-etmos-gold/20' 
                              : 'border-etmos-gold/30 bg-gradient-to-br from-etmos-dark/60 to-etmos-dark/40 hover:border-etmos-gold/60 hover:shadow-md'
                          }`}
                        >
                          <div className="p-3 flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={characterData.selectedCards.includes(card.id)}
                              onChange={() => toggleCard(card.id)}
                              className="w-4 h-4 rounded border-2 border-etmos-gold bg-transparent checked:bg-etmos-gold focus:ring-etmos-gold"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold text-white group-hover:text-etmos-gold transition-colors truncate">
                                {card.name}
                              </div>
                              <div className="text-xs text-gray-400 font-mono">
                                ({card.abbr})
                              </div>
                            </div>
                          </div>
                          {characterData.selectedCards.includes(card.id) && (
                            <div className="absolute top-1 right-1 w-2 h-2 bg-etmos-gold rounded-full"></div>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Características */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2 font-cinzel">
                    🧠 Características
                  </h3>
                  <div className="bg-gradient-to-br from-etmos-purple/60 to-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40 shadow-lg">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {magicCardsData.caracteristicas.map((card) => (
                        <label 
                          key={card.id} 
                          className={`group relative overflow-hidden rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                            characterData.selectedCards.includes(card.id)
                              ? 'border-etmos-gold bg-gradient-to-br from-etmos-gold/20 to-etmos-gold/10 shadow-md shadow-etmos-gold/20' 
                              : 'border-etmos-gold/30 bg-gradient-to-br from-etmos-dark/60 to-etmos-dark/40 hover:border-etmos-gold/60 hover:shadow-md'
                          }`}
                        >
                          <div className="p-3 flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={characterData.selectedCards.includes(card.id)}
                              onChange={() => toggleCard(card.id)}
                              className="w-4 h-4 rounded border-2 border-etmos-gold bg-transparent checked:bg-etmos-gold focus:ring-etmos-gold"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold text-white group-hover:text-etmos-gold transition-colors truncate">
                                {card.name}
                              </div>
                              <div className="text-xs text-gray-400 font-mono">
                                ({card.abbr})
                              </div>
                            </div>
                          </div>
                          {characterData.selectedCards.includes(card.id) && (
                            <div className="absolute top-1 right-1 w-2 h-2 bg-etmos-gold rounded-full"></div>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Complementos (Level-based) */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2 font-cinzel">
                    ⭐ Complementos (Desbloqueados por Nível)
                  </h3>
                  <div className="bg-gradient-to-br from-indigo-600/60 to-indigo-800/80 rounded-xl p-6 border border-etmos-gold/40 shadow-lg">
                    <div className="mb-4 p-3 bg-indigo-900/40 rounded-lg border border-indigo-400/30">
                      <p className="text-sm text-gray-200 text-center">
                        🎓 <span className="font-bold text-etmos-gold">Complementos são desbloqueados automaticamente pelo seu nível!</span>
                      </p>
                      <div className="text-xs text-gray-400 mt-2 grid grid-cols-2 gap-2">
                        <div>• Nível 1: 5 cartas básicas</div>
                        <div>• Nível 2: + Adição</div>
                        <div>• Nível 3: + Variação, Negação, Derivação</div>
                        <div>• Nível 4: + Inerte</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {magicCardsData.complementos.map((card) => {
                        const isUnlocked = card.requiredLevel <= characterData.nivel;
                        const isSelected = characterData.selectedCards.includes(card.id);
                        
                        return (
                          <div
                            key={card.id}
                            className={`group relative overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                              isUnlocked
                                ? isSelected
                                  ? 'border-etmos-gold bg-gradient-to-br from-etmos-gold/20 to-etmos-gold/10 shadow-md shadow-etmos-gold/20'
                                  : 'border-indigo-400/60 bg-gradient-to-br from-indigo-600/40 to-indigo-800/40'
                                : 'border-gray-600/40 bg-gradient-to-br from-gray-700/40 to-gray-800/40 opacity-50'
                            }`}
                          >
                            <div className="p-3 flex items-center gap-3">
                              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                isUnlocked 
                                  ? 'border-etmos-gold bg-etmos-gold' 
                                  : 'border-gray-500 bg-transparent'
                              }`}>
                                {isUnlocked && (
                                  <div className="w-2 h-2 rounded-full bg-etmos-dark"></div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className={`text-sm font-bold transition-colors truncate ${
                                  isUnlocked ? 'text-white' : 'text-gray-500'
                                }`}>
                                  {card.name}
                                </div>
                                <div className={`text-xs font-mono ${
                                  isUnlocked ? 'text-gray-300' : 'text-gray-600'
                                }`}>
                                  ({card.abbr}) - Nível {card.requiredLevel}
                                </div>
                              </div>
                            </div>
                            {isUnlocked && (
                              <div className="absolute top-1 right-1 w-2 h-2 bg-etmos-gold rounded-full"></div>
                            )}
                            {!isUnlocked && (
                              <div className="absolute top-1 right-1 text-gray-500 text-xs">
                                🔒
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* Dice Results Log - Bottom Right */}
      {diceResults.length > 0 && (
        <div className="fixed bottom-6 right-6 z-30 w-80">
          <div className="bg-etmos-dark/90 rounded-xl p-4 border border-etmos-gold/40 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-bold text-etmos-gold font-cinzel">Resultados dos Dados</h4>
              {campaignInfo && (
                <span className="text-xs bg-green-600 text-white px-2 py-1 rounded-full">
                  Em Campanha
                </span>
              )}
            </div>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {diceResults.map((result) => (
                <div key={result.id} className="bg-etmos-purple/60 rounded-lg p-3 border border-etmos-gold/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-etmos-gold">{result.attribute}</span>
                    <span className="text-xs text-gray-400">{result.timestamp}</span>
                  </div>
                  <div className="text-sm text-gray-200">
                    <span>🎲 {result.dice1} + {result.dice2} + {result.attributeValue} = </span>
                    <span className="font-bold text-etmos-gold text-lg">{result.total}</span>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setDiceResults([])}
              className="mt-3 w-full px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition"
            >
              Limpar Histórico
            </button>
          </div>
        </div>
      )}

      {/* Threshold Modifier Modal */}
      {showThresholdModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-etmos-purple rounded-xl p-6 border border-etmos-gold/40 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-etmos-gold mb-4 font-cinzel">
              Modificar {thresholdType === 'ferimentos' ? 'Ferimentos' : 'Estresse'}
            </h3>
            <div className="mb-4">
              <p className="text-gray-300 mb-2">
                Valor base: {thresholdType === 'ferimentos' 
                  ? calculateMaxFerimentos(characterData.atributos.corpo, 0)
                  : calculateMaxEstresse(characterData.atributos.alma, 0)}
              </p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setThresholdModifier(prev => prev - 1)}
                  className="w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark flex items-center justify-center hover:bg-opacity-90 transition"
                >
                  <FiMinus size={16} />
                </button>
                <span className="text-2xl font-bold text-etmos-gold w-12 text-center">
                  {thresholdModifier > 0 ? `+${thresholdModifier}` : thresholdModifier}
                </span>
                <button
                  onClick={() => setThresholdModifier(prev => prev + 1)}
                  className="w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark flex items-center justify-center hover:bg-opacity-90 transition"
                >
                  <FiPlus size={16} />
                </button>
              </div>
              <p className="text-gray-400 text-sm mt-2">
                Novo máximo: {thresholdType === 'ferimentos' 
                  ? calculateMaxFerimentos(characterData.atributos.corpo, thresholdModifier || 0)
                  : calculateMaxEstresse(characterData.atributos.alma, thresholdModifier || 0)}
              </p>
              <p className="text-gray-400 text-sm mt-1">
                Modificador atual: {thresholdType === 'ferimentos' 
                  ? (characterData.ferimentos.modifier || 0)
                  : (characterData.fadiga.modifier || 0)}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowThresholdModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-600 text-white hover:bg-gray-700 transition"
              >
                Cancelar
              </button>
              <button
                onClick={applyThresholdModifier}
                className="px-4 py-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 