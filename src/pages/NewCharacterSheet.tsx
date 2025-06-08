import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, chatService } from '../services/firestore';
import type { Character, Campaign } from '../types';
import { FiSave, FiPlus, FiMinus, FiChevronDown, FiChevronUp, FiDribbble, FiChevronLeft, FiSettings, FiX, FiEye, FiEyeOff } from 'react-icons/fi';

// Helper to hide number input spinners
const numberInputStyle = `w-24 p-2 text-center rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`;

// Reusable component for displaying a stat with a label
const StatDisplay: React.FC<{ label: string; value: string | number; }> = ({ label, value }) => (
  <div className="flex items-center justify-between">
    <span className="font-semibold">{label}</span>
    <span className="text-xl font-bold">{value}</span>
  </div>
);

// Reusable card for sections
const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-[#1A1625] rounded-lg p-5 ${className}`}>
    <h3 className="text-lg font-bold text-gold playfair-display mb-4">{title}</h3>
    <div className="space-y-4">{children}</div>
  </div>
);

// Reusable component for editable attributes
const AttributeInput: React.FC<{ label: string; value: number; onUpdate: (newValue: number) => void; onRoll: () => void; isOwner: boolean; }> = ({ label, value, onUpdate, onRoll, isOwner }) => (
  <div className="flex items-center justify-between">
    <label className="font-semibold">{label}</label>
    <div className="flex items-center gap-2">
      {isOwner && <button onClick={() => onUpdate(value - 1)} className="p-1 rounded-full bg-white/10 text-white hover:bg-white/20"><FiMinus size={14} /></button>}
      <span className="text-xl font-bold w-8 text-center">{value}</span>
      {isOwner && <button onClick={() => onUpdate(value + 1)} className="p-1 rounded-full bg-white/10 text-white hover:bg-white/20"><FiPlus size={14} /></button>}
      <button onClick={onRoll} className="p-1 text-white hover:text-gold" title={`Rolar ${label}`}><FiDribbble size={16} /></button>
    </div>
  </div>
);

// Reusable component for text areas
const TextAreaInput: React.FC<{ label: string; value: string; onUpdate: (newValue: string) => void; rows?: number }> = ({ label, value, onUpdate, rows = 3 }) => (
  <div>
    <label className="font-semibold text-white mb-2 block">{label}</label>
    <textarea
      value={value}
      onChange={(e) => onUpdate(e.target.value)}
      rows={rows}
      className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
    />
  </div>
);

const ResourceDisplay: React.FC<{ 
  label: string; 
  current: number; 
  max: number; 
  onCurrentUpdate: (newValue: number) => void;
  onMaxUpdate: (newMax: number) => void;
  isOwner: boolean;
}> = ({ label, current, max, onCurrentUpdate, onMaxUpdate, isOwner }) => {
  const [isEditingMax, setIsEditingMax] = useState(false);
  const [newMax, setNewMax] = useState(max);

  const handleSaveMax = () => {
    onMaxUpdate(newMax);
    setIsEditingMax(false);
  };

  const percentage = max > 0 ? (current / max) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
           <label className="font-semibold">{label}</label>
           {isOwner && <button onClick={() => setIsEditingMax(!isEditingMax)} className="text-gray-400 hover:text-white"><FiSettings size={14}/></button>}
        </div>
        <span className="font-semibold text-lg">{`${current} / ${max}`}</span>
      </div>
      {isEditingMax ? (
        <div className="flex items-center gap-2">
          <input 
            type="number" 
            value={newMax} 
            onChange={e => setNewMax(parseInt(e.target.value) || 0)} 
            className={`${numberInputStyle} w-24`}
          />
          <button onClick={handleSaveMax} className="px-3 py-2 rounded-md bg-lilac text-white text-sm">Salvar</button>
        </div>
      ) : (
        <div className="w-full bg-[#231F32] rounded-full h-2.5">
          <div className="bg-lilac h-2.5 rounded-full" style={{ width: `${percentage}%` }}></div>
        </div>
      )}
      {isOwner && (
        <div className="flex items-center justify-end gap-2 mt-2">
            <button onClick={() => onCurrentUpdate(current - 1)} className="p-1 rounded-full bg-white/10 text-white hover:bg-white/20"><FiMinus size={16} /></button>
            <button onClick={() => onCurrentUpdate(current + 1)} className="p-1 rounded-full bg-white/10 text-white hover:bg-white/20"><FiPlus size={16} /></button>
        </div>
      )}
    </div>
  );
};

const NumberInput: React.FC<{ label: string; value: number; onUpdate: (newValue: number) => void; }> = ({ label, value, onUpdate }) => (
    <div className="flex items-center justify-between">
        <label className="font-semibold">{label}</label>
        <input 
            type="number" 
            value={value}
            onChange={(e) => onUpdate(parseInt(e.target.value, 10))}
            className={numberInputStyle}
        />
    </div>
);

const SelectInput: React.FC<{ label: string; value: string; options: string[]; onUpdate: (newValue: string) => void; }> = ({ label, value, options, onUpdate}) => (
  <div className="flex items-center justify-between">
    <label className="font-semibold">{label}</label>
    <select
      value={value}
      onChange={e => onUpdate(e.target.value)}
      className="w-40 p-2 rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
    >
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select>
  </div>
);

const CustomDiceRoller: React.FC<{ onRoll: (dice1: number, dice2: number, modifier: number, total: number, isPublic: boolean) => void; isPublic: boolean; }> = ({ onRoll, isPublic }) => {
    const [modifier, setModifier] = useState(0);

    const handleRoll = () => {
        const dice1 = Math.floor(Math.random() * 6) + 1;
        const dice2 = Math.floor(Math.random() * 6) + 1;
        const total = dice1 + dice2 + modifier;
        onRoll(dice1, dice2, modifier, total, isPublic);
    };

    return (
        <div className="flex items-center gap-2">
            <span className="font-bold">2d6 +</span>
            <input 
                type="number" 
                value={modifier} 
                onChange={e => setModifier(parseInt(e.target.value) || 0)} 
                className={`${numberInputStyle} w-16`} 
                placeholder="0"
            />
            <button onClick={handleRoll} className="p-2 rounded-md bg-lilac text-white hover:bg-[#7B58BC]" title="Rolar 2d6 + modificador">
                <FiDribbble />
            </button>
        </div>
    );
};

function getTimeAgo(date: Date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `há ${diff} segundo${diff !== 1 ? 's' : ''}`;
  if (diff < 3600) return `há ${Math.floor(diff / 60)} minuto${diff < 120 ? '' : 's'}`;
  return `há ${Math.floor(diff / 3600)} hora${diff < 7200 ? '' : 's'}`;
}

const DiceResultsDisplay: React.FC<{ 
  results: Array<{
    id: number;
    attribute: string;
    dice1: number;
    dice2: number;
    attributeValue: number;
    total: number;
    timestamp: Date;
  }>;
  onClear: () => void;
  campaignInfo?: Campaign | null;
}> = ({ results, onClear, campaignInfo }) => {
  if (results.length === 0) return null;
  
  return (
    <div className="fixed bottom-6 right-6 z-30 w-96">
      <div className="bg-[#1A1625] rounded-xl p-4 border border-gold/40 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-lg font-bold text-gold playfair-display">Resultados dos Dados</h4>
          {campaignInfo && (
            <span className="text-xs bg-green-600 text-white px-2 py-1 rounded-full">
              Em Campanha
            </span>
          )}
        </div>
        
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {results.map((result) => (
            <div key={result.id} className="bg-[#231F32] rounded-xl p-4 border border-gold/30 shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-gold">{result.attribute}</span>
                <span className="text-xs text-gray-400">{getTimeAgo(result.timestamp)}</span>
              </div>
              <div className="text-sm text-gray-300 mb-1">
                2d6+{result.attributeValue} ({result.dice1}, {result.dice2})
              </div>
              <div className="text-3xl font-extrabold text-gold">{result.total}</div>
            </div>
          ))}
        </div>
        
        <button
          onClick={onClear}
          className="mt-3 w-full px-3 py-2 text-sm bg-white/10 text-white rounded-lg hover:bg-white/20 transition"
        >
          Limpar Histórico
        </button>
      </div>
    </div>
  );
};

const CollapsibleSectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string; defaultOpen?: boolean }> = ({ title, children, className, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`bg-[#1A1625] rounded-lg ${className}`}>
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-5 text-left">
        <h3 className="text-lg font-bold text-gold playfair-display">{title}</h3>
        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
      </button>
      {isOpen && (
        <div className="px-5 pb-5 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
};

const magicCardsData = {
  funcoes: [ { id: 'alterar', name: 'Alterar', abbr: 'Al', category: 'Função' }, { id: 'aprisionar', name: 'Aprisionar', abbr: 'Ar', category: 'Função' }, { id: 'atacar', name: 'Atacar/Ferir', abbr: 'Im', category: 'Função' }, { id: 'atrair', name: 'Atrair/Repelir', abbr: 'Ir', category: 'Função' }, { id: 'banir', name: 'Banir', abbr: 'En', category: 'Função' }, { id: 'controlar', name: 'Controlar', abbr: 'Et', category: 'Função' }, { id: 'destruir', name: 'Destruir', abbr: 'As', category: 'Função' }, { id: 'empoderar', name: 'Empoderar', abbr: 'Em', category: 'Função' }, { id: 'enfraquecer', name: 'Enfraquecer', abbr: 'In', category: 'Função' }, { id: 'invocar', name: 'Invocar/Criar', abbr: 'Ev', category: 'Função' }, { id: 'juntar', name: 'Juntar/Conectar', abbr: 'Un', category: 'Função' }, { id: 'marcar', name: 'Marcar', abbr: 'Es', category: 'Função' }, { id: 'proteger', name: 'Proteger', abbr: 'Am', category: 'Função' }, { id: 'restaurar', name: 'Restaurar', abbr: 'An', category: 'Função' }, { id: 'revelar', name: 'Revelar', abbr: 'Il', category: 'Função' }, { id: 'transmitir', name: 'Transmitir', abbr: 'Or', category: 'Função' }, { id: 'transportar', name: 'Transportar', abbr: 'It', category: 'Função' } ],
  objetos: [ { id: 'abstrato', name: 'Abstrato', abbr: 'Ala', category: 'Objeto' }, { id: 'alma', name: 'Alma', abbr: 'Ani', category: 'Objeto' }, { id: 'animais', name: 'Animais', abbr: 'Ali', category: 'Objeto' }, { id: 'aura', name: 'Aura', abbr: 'Iro', category: 'Objeto' }, { id: 'cadaver', name: 'Cadáver', abbr: 'Eva', category: 'Objeto' }, { id: 'clima', name: 'Clima', abbr: 'Ayu', category: 'Objeto' }, { id: 'comida', name: 'Comida', abbr: 'Ibo', category: 'Objeto' }, { id: 'construcao', name: 'Construção', abbr: 'Omu', category: 'Objeto' }, { id: 'elemento', name: 'Elemento', abbr: 'Eli', category: 'Objeto' }, { id: 'explosao', name: 'Explosão', abbr: 'Epi', category: 'Objeto' }, { id: 'inanimado', name: 'Inanimado', abbr: 'Exa', category: 'Objeto' }, { id: 'informacao', name: 'Informação', abbr: 'Azi', category: 'Objeto' }, { id: 'mente', name: 'Mente/Pensamento', abbr: 'Imu', category: 'Objeto' }, { id: 'pessoa', name: 'Pessoa', abbr: 'Ivi', category: 'Objeto' }, { id: 'sentido', name: 'Sentido', abbr: 'Una', category: 'Objeto' }, { id: 'tecnologia', name: 'Tecnologia', abbr: 'Ina', category: 'Objeto' }, { id: 'tempo', name: 'Tempo', abbr: 'Anu', category: 'Objeto' }, { id: 'terreno', name: 'Terreno', abbr: 'Era', category: 'Objeto' }, { id: 'vegetacao', name: 'Vegetação/Flora', abbr: 'Ora', category: 'Objeto' } ],
  caracteristicas: [ { id: 'acido', name: 'Ácido', abbr: 'Dum', category: 'Característica' }, { id: 'agua', name: 'Água', abbr: 'Quan', category: 'Característica' }, { id: 'ar', name: 'Ar', abbr: 'Aer', category: 'Característica' }, { id: 'armas', name: 'Armas', abbr: 'Impe', category: 'Característica' }, { id: 'cheiro', name: 'Cheiro', abbr: 'Kar', category: 'Característica' }, { id: 'corpo', name: 'Corpo', abbr: 'Phys', category: 'Característica' }, { id: 'dimensional', name: 'Dimensional', abbr: 'Rat', category: 'Característica' }, { id: 'eletrico', name: 'Elétrico', abbr: 'Triz', category: 'Característica' }, { id: 'emocao', name: 'Emoção', abbr: 'Bhas–', category: 'Característica' }, { id: 'escuridao', name: 'Escuridão', abbr: 'Ten', category: 'Característica' }, { id: 'fogo', name: 'Fogo', abbr: 'Ig', category: 'Característica' }, { id: 'forca', name: 'Força', abbr: 'Vib', category: 'Característica' }, { id: 'gravidade', name: 'Gravidade', abbr: 'Ym', category: 'Característica' }, { id: 'idioma', name: 'Idioma', abbr: 'Hin', category: 'Característica' }, { id: 'ilusao', name: 'Ilusão', abbr: 'Alui', category: 'Característica' }, { id: 'loucura', name: 'Loucura', abbr: 'Mok', category: 'Característica' }, { id: 'luz', name: 'Luz', abbr: 'Lum', category: 'Característica' }, { id: 'magia', name: 'Magia', abbr: 'Mag', category: 'Característica' }, { id: 'movimento', name: 'Movimento', abbr: 'Tum', category: 'Característica' }, { id: 'municao', name: 'Munição', abbr: 'Sag', category: 'Característica' }, { id: 'necrotico', name: 'Necrótico', abbr: 'Necro', category: 'Característica' }, { id: 'nojento', name: 'Nojento/Secreção', abbr: 'Apu', category: 'Característica' }, { id: 'paladar', name: 'Paladar', abbr: 'Gus', category: 'Característica' }, { id: 'pedra', name: 'Pedra', abbr: 'Roc', category: 'Característica' }, { id: 'radiacao', name: 'Radiação', abbr: 'Cand', category: 'Característica' }, { id: 'reflexo', name: 'Reflexo/Espelho', abbr: 'Kan', category: 'Característica' }, { id: 'sangue', name: 'Sangue', abbr: 'Hem', category: 'Característica' }, { id: 'som', name: 'Som', abbr: 'Mul', category: 'Característica' }, { id: 'sono', name: 'Sono', abbr: 'Cysg', category: 'Característica' }, { id: 'tecido', name: 'Tecido', abbr: 'Tuni', category: 'Característica' }, { id: 'terra', name: 'Terra', abbr: 'Mun', category: 'Característica' }, { id: 'velocidade', name: 'Velocidade', abbr: 'Ast', category: 'Característica' }, { id: 'veneno', name: 'Veneno', abbr: 'Tox', category: 'Característica' }, { id: 'visao', name: 'Visão', abbr: 'Ocul', category: 'Característica' } ],
  complementos: [ { id: 'maior', name: 'Maior', abbr: 'Mor', category: 'Complemento', requiredLevel: 1 }, { id: 'menor', name: 'Menor', abbr: 'Min', category: 'Complemento', requiredLevel: 1 }, { id: 'circulo', name: 'Círculo/Redoma/Esfera', abbr: 'San', category: 'Complemento', requiredLevel: 1 }, { id: 'parede', name: 'Parede/Barreira/Muralha', abbr: 'Sar', category: 'Complemento', requiredLevel: 1 }, { id: 'objeto_geral', name: 'Objeto em Geral', abbr: 'Sin', category: 'Complemento', requiredLevel: 1 }, { id: 'adicao', name: 'Adição', abbr: 'Ag', category: 'Complemento', requiredLevel: 2 }, { id: 'variacao', name: 'Variação', abbr: 'Ada-', category: 'Complemento', requiredLevel: 3 }, { id: 'negacao', name: 'Negação', abbr: 'No-', category: 'Complemento', requiredLevel: 3 }, { id: 'derivacao', name: 'Derivação', abbr: 'Mut-', category: 'Complemento', requiredLevel: 3 }, { id: 'inerte', name: 'Inerte', abbr: 'Itam', category: 'Complemento', requiredLevel: 4 } ]
};

const MagicCardSelector: React.FC<{
  title: string;
  cards: { id: string; name: string }[];
  selectedCards: string[];
  onToggle: (cardId: string) => void;
}> = ({ title, cards, selectedCards, onToggle }) => (
  <div>
    <h4 className="font-semibold text-white mb-3 text-md">{title}</h4>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {cards.map(card => (
        <label key={card.id} className="flex items-center space-x-2 bg-[#231F32] p-2 rounded-md cursor-pointer hover:bg-white/10 transition-colors">
          <input
            type="checkbox"
            checked={selectedCards.includes(card.id)}
            onChange={() => onToggle(card.id)}
            className="h-4 w-4 rounded bg-white/20 text-[#8A63D2] border-gray-500 focus:ring-[#8A63D2]"
          />
          <span className="text-sm">{card.name}</span>
        </label>
      ))}
    </div>
  </div>
);

export default function NewCharacterSheet() {
  const { characterId } = useParams<{ characterId: string }>();
  const { user } = useAuth();
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRollPublic, setIsRollPublic] = useState(true);
  const [diceResults, setDiceResults] = useState<Array<{
    id: number;
    attribute: string;
    dice1: number;
    dice2: number;
    attributeValue: number;
    total: number;
    timestamp: Date;
  }>>([]);
  const [campaignInfo, setCampaignInfo] = useState<Campaign | null>(null);

  useEffect(() => {
    if (!characterId) {
      setError("ID do personagem não encontrado.");
      setLoading(false);
      return;
    }

    const unsubscribe = characterService.onCharacterChange(characterId, (char: any) => {
      if (char) {
        setCharacter(char);
        
        // Load campaign info if character is in a campaign
        if (char.campaignId) {
          campaignService.getById(char.campaignId).then((campaign) => {
            setCampaignInfo(campaign);
          });
        } else {
          setCampaignInfo(null);
        }
      } else {
        setError("Personagem não encontrado.");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [characterId]);

  const handleUpdate = async () => {
    if (!character || !character.id) return;
    await characterService.update(character.id, character);
    // Maybe add a "saved" toast/notification here
  };

  const handleAttributeRoll = async (attributeValue: number, attributeName: string) => {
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
      timestamp: new Date()
    };
    
    // Add to local results
    setDiceResults(prev => [result, ...prev.slice(0, 4)]);
    
    // Send to campaign chat if character is in a campaign
    if (campaignInfo && character) {
      try {
        const playerName = user!.displayName || 'Jogador';
        const characterName = character.nome || 'Personagem';
        const messageText = `${playerName} (${characterName}) rolou ${attributeName}`;
        
        const messageData: any = {
          userId: user!.id,
          userName: playerName,
          message: messageText,
          type: isRollPublic ? 'dice' : 'private-dice',
          diceResult: {
            dice1,
            dice2,
            bonus: attributeValue,
            total,
            attribute: attributeName
          },
          isPrivate: !isRollPublic
        };
        
        // Only add targetUserId for private rolls
        if (!isRollPublic) {
          messageData.targetUserId = campaignInfo.gmId;
        }
        
        await chatService.sendMessage(campaignInfo.id!, messageData);
      } catch (error) {
        console.error('Error sending dice roll to campaign chat:', error);
      }
    }
  };

  const handleCustomRoll = async (dice1: number, dice2: number, modifier: number, total: number, isPublic: boolean) => {
    const rollResult = {
      id: Date.now(),
      attribute: `Rolagem Customizada (2d6+${modifier})`,
      dice1,
      dice2,
      attributeValue: modifier,
      total,
      timestamp: new Date()
    };
    
    // Add to local results
    setDiceResults(prev => [rollResult, ...prev.slice(0, 4)]);
    
    // Send to campaign chat if character is in a campaign
    if (campaignInfo && character) {
      try {
        const playerName = user!.displayName || 'Jogador';
        const characterName = character.nome || 'Personagem';
        const messageText = `${playerName} (${characterName}) rolou dados customizados (2d6+${modifier})`;
        
        const messageData: any = {
          userId: user!.id,
          userName: playerName,
          message: messageText,
          type: isPublic ? 'dice' : 'private-dice',
          diceResult: {
            dice1,
            dice2,
            bonus: modifier,
            total,
            attribute: `Rolagem Customizada (2d6+${modifier})`
          },
          isPrivate: !isPublic
        };
        
        // Only add targetUserId for private rolls
        if (!isPublic) {
          messageData.targetUserId = campaignInfo.gmId;
        }
        
        await chatService.sendMessage(campaignInfo.id!, messageData);
      } catch (error) {
        console.error('Error sending custom dice roll to campaign chat:', error);
      }
    }
  };

  const handleAttributeChange = (attr: 'alma' | 'corpo' | 'mente', value: number) => {
    setCharacter(prev => prev ? { ...prev, atributos: { ...prev.atributos, [attr]: value } } : null);
  };

  const handleStatChange = (stat: 'ferimentos' | 'fadiga', type: 'current' | 'max', value: number) => {
    setCharacter(prev => {
        if (!prev) return null;
        return {
            ...prev,
            [stat]: {
                ...prev[stat],
                [type]: value
            }
        };
    });
  };
  
  const handleInfoChange = (field: 'anoEscolar' | 'nivel' | 'idade' | 'dadosEmpenho', value: number | string) => {
    setCharacter(prev => prev ? { ...prev, [field]: value } : null);
  };

  const handleConceptChange = (field: keyof Character['conceito'], value: string) => {
    setCharacter(prev => prev ? { ...prev, conceito: { ...prev.conceito, [field]: value } } : null);
  };

  const handleHabilidadesChange = (field: keyof Character['habilidades'], value: string) => {
    setCharacter(prev => prev ? { ...prev, habilidades: { ...prev.habilidades, [field]: value } } : null);
  };

  const handleCardToggle = (cardId: string) => {
    setCharacter(prev => {
      if (!prev) return null;
      const newSelectedCards = prev.selectedCards.includes(cardId)
        ? prev.selectedCards.filter(id => id !== cardId)
        : [...prev.selectedCards, cardId];
      return { ...prev, selectedCards: newSelectedCards };
    });
  };

  if (loading) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Carregando ficha de personagem...</div>;
  if (error) return <div className="min-h-screen bg-[#0D0B14] text-center p-24 text-red-400">{error}</div>;
  if (!character) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Personagem não encontrado.</div>;

  const isOwner = user?.id === character.userId;

  const anoEscolarOptions = ["1", "2", "3", "Graduação 1", "Graduação 2", "Graduado"];

  const nivelOptions = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: `Nível ${i + 1}` }));

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      <nav className="fixed w-full z-30 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link to="/new-dashboard" className="text-white p-2 rounded-full hover:bg-white/10 transition-colors" title="Voltar ao Dashboard">
                <FiChevronLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">{character.nome}</h1>
                <p className="text-xs text-gray-400">
                    {character.anoEscolar} • Nível {character.nivel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setIsRollPublic(!isRollPublic)} className="flex items-center gap-2 text-sm px-3 py-2 rounded-md bg-white/10 hover:bg-white/20">
                {isRollPublic ? <FiEye/> : <FiEyeOff/>}
                <span>{isRollPublic ? 'Público' : 'Privado'}</span>
              </button>
              {isOwner && (
                <button onClick={handleUpdate} className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#8A63D2] text-white text-sm font-semibold hover:bg-[#7B58BC] transition-colors">
                  <FiSave size={16}/> Salvar
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Left Fixed Column */}
            <div className="md:col-span-4 lg:col-span-3">
               <div className="sticky top-20 space-y-8">
                <SectionCard title="Informações Básicas">
                  {isOwner 
                    ? <SelectInput label="Ano Escolar" value={String(character.anoEscolar)} options={anoEscolarOptions} onUpdate={(v) => handleInfoChange('anoEscolar', v)} /> 
                    : <StatDisplay label="Ano Escolar" value={`${character.anoEscolar}º Ano`} />
                  }
                  {isOwner ? <NumberInput label="Nível" value={character.nivel} onUpdate={(v) => handleInfoChange('nivel', v as number)} /> : <StatDisplay label="Nível" value={character.nivel} />}
                  {isOwner ? <NumberInput label="Idade" value={character.idade} onUpdate={(v) => handleInfoChange('idade', v as number)} /> : <StatDisplay label="Idade" value={character.idade} />}
                  {isOwner ? <NumberInput label="Dados de Empenho" value={character.dadosEmpenho} onUpdate={(v) => handleInfoChange('dadosEmpenho', v as number)} /> : <StatDisplay label="Dados de Empenho" value={character.dadosEmpenho} />}
                </SectionCard>

                <SectionCard title="Atributos">
                   <AttributeInput label="Alma" value={character.atributos.alma} onUpdate={(v) => handleAttributeChange('alma', v)} onRoll={() => handleAttributeRoll(character.atributos.alma, 'Alma')} isOwner={isOwner}/>
                   <AttributeInput label="Corpo" value={character.atributos.corpo} onUpdate={(v) => handleAttributeChange('corpo', v)} onRoll={() => handleAttributeRoll(character.atributos.corpo, 'Corpo')} isOwner={isOwner}/>
                   <AttributeInput label="Mente" value={character.atributos.mente} onUpdate={(v) => handleAttributeChange('mente', v)} onRoll={() => handleAttributeRoll(character.atributos.mente, 'Mente')} isOwner={isOwner}/>
                </SectionCard>

                 <SectionCard title="Rolagem Customizada">
                    <CustomDiceRoller onRoll={handleCustomRoll} isPublic={isRollPublic} />
                 </SectionCard>
                
                <SectionCard title="Recursos">
                    <ResourceDisplay label="Fadiga" current={character.fadiga.current} max={character.fadiga.max} onCurrentUpdate={(v) => handleStatChange('fadiga', 'current', v)} onMaxUpdate={(v) => handleStatChange('fadiga', 'max', v)} isOwner={isOwner} />
                    <ResourceDisplay label="Ferimentos" current={character.ferimentos.current} max={character.ferimentos.max} onCurrentUpdate={(v) => handleStatChange('ferimentos', 'current', v)} onMaxUpdate={(v) => handleStatChange('ferimentos', 'max', v)} isOwner={isOwner} />
                </SectionCard>
               </div>
            </div>

            {/* Right Scrollable Column */}
            <div className="md:col-span-8 lg:col-span-9 space-y-8">
               <CollapsibleSectionCard title="Conceito do Personagem">
                <TextAreaInput label="Básicos" value={character.conceito.basicos} onUpdate={(v) => handleConceptChange('basicos', v)} />
                <TextAreaInput label="Aparência" value={character.conceito.aparencia} onUpdate={(v) => handleConceptChange('aparencia', v)} />
                <TextAreaInput label="Valores" value={character.conceito.valores} onUpdate={(v) => handleConceptChange('valores', v)} />
                <TextAreaInput label="Futuro" value={character.conceito.futuro} onUpdate={(v) => handleConceptChange('futuro', v)} />
              </CollapsibleSectionCard>

              <CollapsibleSectionCard title="Habilidades & Inventário">
                <TextAreaInput label="Origens" value={character.habilidades.origens} onUpdate={(v) => handleHabilidadesChange('origens', v)} />
                <TextAreaInput label="Práticas" value={character.habilidades.praticas} onUpdate={(v) => handleHabilidadesChange('praticas', v)} />
                <TextAreaInput label="Teóricas" value={character.habilidades.teoricas} onUpdate={(v) => handleHabilidadesChange('teoricas', v)} />
                <TextAreaInput label="Inventário" value={character.habilidades.inventario} onUpdate={(v) => handleHabilidadesChange('inventario', v)} rows={5} />
              </CollapsibleSectionCard>

              <CollapsibleSectionCard title="Marcas de Crescimento">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#231F32] rounded-lg p-4">
                    <h4 className="text-sm font-bold text-gold mb-2">Experiências</h4>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">{character.marcosCrescimento?.experiencias || 0}</div>
                      <div className="text-xs text-gray-400">Total acumulado</div>
                    </div>
                  </div>
                  <div className="bg-[#231F32] rounded-lg p-4">
                    <h4 className="text-sm font-bold text-gold mb-2">Aventuras</h4>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">{character.marcosCrescimento?.aventuras || 0}</div>
                      <div className="text-xs text-gray-400">Campanhas concluídas</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <TextAreaInput 
                    label="Anotações de Progresso" 
                    value={character.marcosCrescimento?.anotacoes || ''} 
                    onUpdate={(v) => setCharacter(prev => prev ? { 
                      ...prev, 
                      marcosCrescimento: { 
                        ...prev.marcosCrescimento, 
                        anotacoes: v 
                      } 
                    } : null)} 
                    rows={3} 
                  />
                </div>
              </CollapsibleSectionCard>

              <CollapsibleSectionCard title="Partículas Mágicas">
                <MagicCardSelector 
                  title="Funções"
                  cards={magicCardsData.funcoes}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
                <MagicCardSelector 
                  title="Objetos"
                  cards={magicCardsData.objetos}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
                 <MagicCardSelector 
                  title="Características"
                  cards={magicCardsData.caracteristicas}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
                 <MagicCardSelector 
                  title="Complementos"
                  cards={magicCardsData.complementos}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
              </CollapsibleSectionCard>
            </div>

          </div>
        </div>
      </main>
      <DiceResultsDisplay 
        results={diceResults} 
        onClear={() => setDiceResults([])} 
        campaignInfo={campaignInfo}
      />
    </div>
  );
} 