import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, chatService, type Character } from '../services/firestore';
import { Timestamp } from 'firebase/firestore';
import { 
  FiUser, 
  FiHeart,
  FiZap,
  FiEye,
  FiSquare,
  FiSave,
  FiAlertCircle,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiMinus
} from 'react-icons/fi';

// Magic Cards Data
const magicCardsData = {
  funcoes: [
    { id: 'alterar', name: 'Alterar', abbr: 'Al' },
    { id: 'aprisionar', name: 'Aprisionar', abbr: 'Ar' },
    { id: 'atacar', name: 'Atacar/Ferir', abbr: 'Im' },
    { id: 'atrair', name: 'Atrair/Repelir', abbr: 'Ir' },
    { id: 'banir', name: 'Banir', abbr: 'En' },
    { id: 'controlar', name: 'Controlar', abbr: 'Et' },
    { id: 'destruir', name: 'Destruir', abbr: 'As' },
    { id: 'empoderar', name: 'Empoderar', abbr: 'Em' },
    { id: 'enfraquecer', name: 'Enfraquecer', abbr: 'In' },
    { id: 'invocar', name: 'Invocar/Criar', abbr: 'Ev' },
    { id: 'juntar', name: 'Juntar/Conectar', abbr: 'Un' },
    { id: 'marcar', name: 'Marcar', abbr: 'Es' },
    { id: 'proteger', name: 'Proteger', abbr: 'Am' },
    { id: 'restaurar', name: 'Restaurar', abbr: 'An' },
    { id: 'revelar', name: 'Revelar', abbr: 'Il' },
    { id: 'transmitir', name: 'Transmitir', abbr: 'Or' },
    { id: 'transportar', name: 'Transportar', abbr: 'It' }
  ],
  objetos: [
    { id: 'abstrato', name: 'Abstrato', abbr: 'Ala' },
    { id: 'alma', name: 'Alma', abbr: 'Ani' },
    { id: 'animais', name: 'Animais', abbr: 'Ali' },
    { id: 'aura', name: 'Aura', abbr: 'Iro' },
    { id: 'cadaver', name: 'Cadáver', abbr: 'Eva' },
    { id: 'clima', name: 'Clima', abbr: 'Ayu' },
    { id: 'comida', name: 'Comida', abbr: 'Ibo' },
    { id: 'construcao', name: 'Construção', abbr: 'Omu' },
    { id: 'elemento', name: 'Elemento', abbr: 'Eli' },
    { id: 'explosao', name: 'Explosão', abbr: 'Epi' },
    { id: 'inanimado', name: 'Inanimado', abbr: 'Exa' },
    { id: 'informacao', name: 'Informação', abbr: 'Azi' },
    { id: 'mente', name: 'Mente/Pensamento', abbr: 'Imu' },
    { id: 'pessoa', name: 'Pessoa', abbr: 'Ivi' },
    { id: 'sentido', name: 'Sentido', abbr: 'Una' },
    { id: 'tecnologia', name: 'Tecnologia', abbr: 'Ina' },
    { id: 'tempo', name: 'Tempo', abbr: 'Anu' },
    { id: 'terreno', name: 'Terreno', abbr: 'Era' },
    { id: 'vegetacao', name: 'Vegetação/Flora', abbr: 'Ora' }
  ],
  caracteristicas: [
    { id: 'acido', name: 'Ácido', abbr: 'Dum' },
    { id: 'agua', name: 'Água', abbr: 'Quan' },
    { id: 'ar', name: 'Ar', abbr: 'Aer' },
    { id: 'armas', name: 'Armas', abbr: 'Impe' },
    { id: 'cheiro', name: 'Cheiro', abbr: 'Kar' },
    { id: 'corpo', name: 'Corpo', abbr: 'Phys' },
    { id: 'dimensional', name: 'Dimensional', abbr: 'Rat' },
    { id: 'eletrico', name: 'Elétrico', abbr: 'Triz' },
    { id: 'emocao', name: 'Emoção', abbr: 'Bhas–' },
    { id: 'escuridao', name: 'Escuridão', abbr: 'Ten' },
    { id: 'fogo', name: 'Fogo', abbr: 'Ig' },
    { id: 'forca', name: 'Força', abbr: 'Vib' },
    { id: 'gravidade', name: 'Gravidade', abbr: 'Ym' },
    { id: 'idioma', name: 'Idioma', abbr: 'Hin' },
    { id: 'ilusao', name: 'Ilusão', abbr: 'Alui' },
    { id: 'loucura', name: 'Loucura', abbr: 'Mok' },
    { id: 'luz', name: 'Luz', abbr: 'Lum' },
    { id: 'magia', name: 'Magia', abbr: 'Mag' },
    { id: 'movimento', name: 'Movimento', abbr: 'Tum' },
    { id: 'municao', name: 'Munição', abbr: 'Sag' },
    { id: 'necrotico', name: 'Necrótico', abbr: 'Necro' },
    { id: 'nojento', name: 'Nojento/Secreção', abbr: 'Apu' },
    { id: 'paladar', name: 'Paladar', abbr: 'Gus' },
    { id: 'pedra', name: 'Pedra', abbr: 'Roc' },
    { id: 'radiacao', name: 'Radiação', abbr: 'Cand' },
    { id: 'reflexo', name: 'Reflexo/Espelho', abbr: 'Kan' },
    { id: 'sangue', name: 'Sangue', abbr: 'Hem' },
    { id: 'som', name: 'Som', abbr: 'Mul' },
    { id: 'sono', name: 'Sono', abbr: 'Cysg' },
    { id: 'tecido', name: 'Tecido', abbr: 'Tuni' },
    { id: 'terra', name: 'Terra', abbr: 'Mun' },
    { id: 'velocidade', name: 'Velocidade', abbr: 'Ast' },
    { id: 'veneno', name: 'Veneno', abbr: 'Tox' },
    { id: 'visao', name: 'Visão', abbr: 'Ocul' }
  ]
};

export default function CharacterSheet() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isNewCharacter, setIsNewCharacter] = useState(!id);
  const [lastSavedData, setLastSavedData] = useState<string>('');
  const [isUpdatingFromListener, setIsUpdatingFromListener] = useState(false);
  
  // Collapsible sections state
  const [conceitoCollapsed, setConceitoCollapsed] = useState(false);
  const [habilidadesCollapsed, setHabilidadesCollapsed] = useState(false);
  const [cartasCollapsed, setCartasCollapsed] = useState(false);
  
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
    fadiga: { current: 0, max: 5 },
    ferimentos: { current: 0, max: 3 },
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
  
  // Private roll toggle
  const [isPrivateRoll, setIsPrivateRoll] = useState(false);
  
  // Custom dice roller state
  const [customDiceBonus, setCustomDiceBonus] = useState(0);
  
  // Campaign info for chat integration
  const [campaignInfo, setCampaignInfo] = useState<{id: string, gmId: string} | null>(null);

  // Calculate max values based on attributes
  const calculateMaxFerimentos = (corpoValue: number) => {
    return 4 + Math.floor(corpoValue / 2);
  };

  const calculateMaxEstresse = (almaValue: number) => {
    return 4 + almaValue;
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
      const newMaxFerimentos = calculateMaxFerimentos(characterData.atributos.corpo);
      const newMaxEstresse = calculateMaxEstresse(characterData.atributos.alma);
      
      setCharacterData(prev => ({
        ...prev,
        ferimentos: { ...prev.ferimentos, max: newMaxFerimentos },
        fadiga: { ...prev.fadiga, max: newMaxEstresse }
      }));
    }
  }, [characterData.atributos.corpo, characterData.atributos.alma]);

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
            if (character.userId !== user.id) {
              setError('Você não tem permissão para editar este personagem');
              return;
            }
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

  // Create new character
  const createNewCharacter = async () => {
    console.log('🆕 CREATE CHARACTER - Starting creation process');
    
    if (!user || !characterData.nome.trim()) {
      console.log('❌ CREATE CHARACTER - Missing user or name');
      setError('Por favor, insira um nome para o personagem');
      return;
    }

    try {
      setSaveStatus('saving');
      setLoading(true);
      
      const newCharacter = {
        ...characterData,
        selectedCards: [],
        activeCards: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      console.log('🔥 CREATE CHARACTER - About to call characterService.create');
      // Create the character and wait for the ID
      const newId = await characterService.create(newCharacter);
      
      console.log('✅ CREATE CHARACTER - Character created, verifying...');
      // Verify the character was created
      const createdCharacter = await characterService.getById(newId);
      if (!createdCharacter) {
        throw new Error('Failed to verify character creation');
      }

      // Update local state
      setCharacterData(createdCharacter);
      setIsNewCharacter(false);
      setSaveStatus('saved');

      // Check for redirect parameters
      const redirect = searchParams.get('redirect');
      const campaignId = searchParams.get('campaignId');
      const addAsNpc = searchParams.get('addAsNpc');

      if (redirect === 'campaign-owner' && campaignId && addAsNpc === 'true') {
        console.log('🚀 CREATE CHARACTER - Redirecting to campaign owner and adding as NPC');
        
        // Add character as NPC to the campaign
        try {
          const campaign = await campaignService.getById(campaignId);
          if (campaign) {
            const currentNpcIds = campaign.npcIds || [];
            if (!currentNpcIds.includes(newId)) {
              const updatedNpcIds = [...currentNpcIds, newId];
              await campaignService.update(campaignId, { npcIds: updatedNpcIds });
              console.log('✅ Character automatically added as NPC to campaign');
            }
          }
        } catch (npcError) {
          console.error('❌ Error adding character as NPC:', npcError);
          // Continue with redirect even if NPC addition fails
        }
        
        // Redirect to campaign owner page
        navigate(`/campaigns/${campaignId}/manage`, { replace: true });
      } else {
        console.log('🚀 CREATE CHARACTER - Navigating to character page');
        // Navigate to the new character's page
        navigate(`/characters/${newId}`, { replace: true });
      }
    } catch (err) {
      console.error('❌ CREATE CHARACTER - Error:', err);
      setSaveStatus('error');
      setError('Erro ao criar personagem');
    } finally {
      setLoading(false);
    }
  };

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
    if (newSelected.has(cardId)) {
      newSelected.delete(cardId);
    } else {
      newSelected.add(cardId);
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
      <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-etmos-gold">{label}</h3>
          {condition && (
            <span className={`text-sm font-bold ${condition.color}`}>
              {condition.text}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          {/* Decrement Button */}
          <button
            onClick={() => decrementValue(type)}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition font-bold ${
              isDecrementDisabled 
                ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
            }`}
            disabled={isDecrementDisabled}
          >
            <FiMinus size={16} />
          </button>

          {/* Progress Bar */}
          <div className="flex-1 relative">
            <div className="w-full h-8 bg-etmos-dark rounded-lg border border-etmos-gold/40 overflow-hidden">
              {/* Main fill */}
              <div 
                className={`h-full ${color} transition-all duration-300 relative`}
                style={{ width: `${percentage}%` }}
              />
              {/* Current value display */}
              <div className="absolute inset-0 flex items-center justify-center h-8">
                <div className="flex items-center justify-center h-full">
                  <span className={`font-bold text-sm drop-shadow-lg ${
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
            className={`w-8 h-8 rounded-full flex items-center justify-center transition font-bold ${
              isIncrementDisabled 
                ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
            }`}
            disabled={isIncrementDisabled}
          >
            <FiPlus size={16} />
          </button>
        </div>
      </div>
    );
  };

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
      {/* Header */}
      <header className="fixed w-full z-20 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <div className="text-2xl font-serif font-bold text-etmos-gold tracking-wide">Etmos RPG</div>
              <Link to="/dashboard" className="text-etmos-gold font-semibold hover:underline text-lg">Dashboard</Link>
              <span className="text-etmos-gold font-semibold text-lg border-b-2 border-etmos-gold">
                {isNewCharacter ? 'Novo Personagem' : characterData.nome}
              </span>
            </div>
            <div className="flex items-center gap-4">
              {isNewCharacter ? (
                <button
                  onClick={createNewCharacter}
                  disabled={saveStatus === 'saving' || !characterData.nome.trim()}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                    saveStatus === 'saving'
                      ? 'bg-gray-600 cursor-not-allowed'
                      : !characterData.nome.trim()
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-etmos-gold hover:bg-opacity-90 text-etmos-dark'
                  }`}
                >
                  <FiSave size={20} />
                  {saveStatus === 'saving' ? 'Criando...' : 'Criar Personagem'}
                </button>
              ) : (
                <div className="flex items-center gap-2 text-sm">
                  {saveStatus === 'saving' && (
                    <span className="text-yellow-400">Salvando...</span>
                  )}
                  {saveStatus === 'saved' && (
                    <span className="text-green-400">Salvo</span>
                  )}
                  {saveStatus === 'error' && (
                    <span className="text-red-400">Erro ao salvar</span>
                  )}
                </div>
              )}
              <Link to="/profile" className="flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition">
                <FiUser size={20} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="flex pt-20">
        {/* Main Content */}
        <div className={`flex-1 transition-all duration-300`}>
          <div className="p-6 max-w-6xl mx-auto">
            
            {/* Informações Gerais */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Informações Gerais</h2>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-bold text-etmos-gold mb-2">Nome</label>
                    <input
                      type="text"
                      value={characterData.nome}
                      onChange={(e) => setCharacterData(prev => ({ ...prev, nome: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-etmos-gold mb-2">Ano Escolar</label>
                    <input
                      type="number"
                      value={characterData.anoEscolar}
                      onChange={(e) => setCharacterData(prev => ({ ...prev, anoEscolar: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-etmos-gold mb-2">Idade</label>
                    <input
                      type="number"
                      value={characterData.idade}
                      onChange={(e) => setCharacterData(prev => ({ ...prev, idade: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-etmos-gold mb-2">Nível</label>
                    <input
                      type="number"
                      value={characterData.nivel}
                      onChange={(e) => setCharacterData(prev => ({ ...prev, nivel: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-etmos-gold mb-2">Dados de Empenho</label>
                    <input
                      type="number"
                      value={characterData.dadosEmpenho}
                      onChange={(e) => setCharacterData(prev => ({ ...prev, dadosEmpenho: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold"
                    />
                  </div>
                </div>
                
                {/* Campaign Status and Private Roll Toggle */}
                {campaignInfo && (
                  <div className="border-t border-etmos-gold/20 pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm bg-green-600 text-white px-3 py-1 rounded-full font-bold">
                          Em Campanha
                        </span>
                        <span className="text-sm text-gray-300">
                          Dados rolados aparecerão no chat da campanha
                        </span>
                      </div>
                      
                      {/* Private Roll Toggle */}
                      <div className="flex items-center gap-2 p-2 bg-etmos-dark/40 rounded-lg">
                        <input
                          type="checkbox"
                          id="private-roll-toggle"
                          checked={isPrivateRoll}
                          onChange={(e) => setIsPrivateRoll(e.target.checked)}
                          className="w-4 h-4 rounded border-2 border-etmos-gold accent-etmos-gold"
                        />
                        <label htmlFor="private-roll-toggle" className="text-sm text-gray-300 flex items-center gap-1 cursor-pointer">
                          <FiEye size={14} />
                          Rolagens privadas (só GM vê)
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Atributos */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Atributos</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2">
                      <FiHeart className="text-red-400" /> Alma
                    </h3>
                    <button
                      onClick={() => rollDice('Alma', characterData.atributos.alma)}
                      className="p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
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
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2">
                      <FiZap className="text-yellow-400" /> Corpo
                    </h3>
                    <button
                      onClick={() => rollDice('Corpo', characterData.atributos.corpo)}
                      className="p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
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
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2">
                      <FiEye className="text-blue-400" /> Mente
                    </h3>
                    <button
                      onClick={() => rollDice('Mente', characterData.atributos.mente)}
                      className="p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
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
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Estado</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatBar
                  type="estresse"
                  current={characterData.fadiga.current}
                  max={calculateMaxEstresse(characterData.atributos.alma)}
                  label="Estresse"
                  color="bg-yellow-500"
                  condition={getEstresseCondition(characterData.fadiga.current, calculateMaxEstresse(characterData.atributos.alma))}
                />
                <StatBar
                  type="ferimentos"
                  current={characterData.ferimentos.current}
                  max={calculateMaxFerimentos(characterData.atributos.corpo)}
                  label="Ferimentos"
                  color="bg-red-500"
                />
              </div>
            </section>

            {/* Custom Dice Roller */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Rolagem de Dados Customizada</h2>
              <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Dice Configuration */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Configuração</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-etmos-gold mb-2">Tipo de Dado</label>
                        <div className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 text-center font-bold">
                          2d6
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-etmos-gold mb-2">Modificador</label>
                        <input
                          type="number"
                          value={customDiceBonus}
                          onChange={(e) => setCustomDiceBonus(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:border-etmos-gold transition"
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
                      className="w-full px-8 py-4 bg-gradient-to-r from-etmos-gold to-yellow-500 text-etmos-dark rounded-xl font-bold text-lg hover:from-yellow-500 hover:to-etmos-gold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-3"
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
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Marcos de Crescimento</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                  <h3 className="text-lg font-bold text-etmos-gold mb-4">Físico</h3>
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
                  <h3 className="text-lg font-bold text-etmos-gold mb-4">Mental</h3>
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
                  <h3 className="text-lg font-bold text-etmos-gold mb-4">Emocional</h3>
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
                <h2 className="text-2xl font-bold text-etmos-gold font-serif">Conceito</h2>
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
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Básicos</h3>
                    <textarea
                      value={characterData.conceito.basicos}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, basicos: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                  <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Aparência</h3>
                    <textarea
                      value={characterData.conceito.aparencia}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, aparencia: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                  <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Valores e Comportamento</h3>
                    <textarea
                      value={characterData.conceito.valores}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, valores: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                  <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Futuro</h3>
                    <textarea
                      value={characterData.conceito.futuro}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        conceito: { ...prev.conceito, futuro: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Habilidades e Inventário */}
            <section className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold text-etmos-gold font-serif">Habilidades e Inventário</h2>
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
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Origens</h3>
                    <textarea
                      value={characterData.habilidades.origens}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, origens: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                  <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Habilidades Práticas</h3>
                    <textarea
                      value={characterData.habilidades.praticas}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, praticas: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                  <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Habilidades Teóricas</h3>
                    <textarea
                      value={characterData.habilidades.teoricas}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, teoricas: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                  <div className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40">
                    <h3 className="text-lg font-bold text-etmos-gold mb-4">Inventário</h3>
                    <textarea
                      value={characterData.habilidades.inventario}
                      onChange={(e) => setCharacterData(prev => ({
                        ...prev,
                        habilidades: { ...prev.habilidades, inventario: e.target.value }
                      }))}
                      className="w-full h-24 px-3 py-2 rounded-lg bg-etmos-dark text-white border border-etmos-gold/40 focus:outline-none focus:ring-2 focus:ring-etmos-gold resize-none"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Cartas Mágicas */}
            <section className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold text-etmos-gold font-serif">Partículas Mágicas</h2>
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
                    <h3 className="text-lg font-bold text-etmos-gold mb-2 flex items-center gap-2">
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
                    <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2">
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
                    <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2">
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
                    <h3 className="text-xl font-bold text-etmos-gold mb-4 flex items-center gap-2">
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
                <h4 className="text-lg font-bold text-etmos-gold font-serif">Resultados dos Dados</h4>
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
      </div>
    </div>
  );
} 