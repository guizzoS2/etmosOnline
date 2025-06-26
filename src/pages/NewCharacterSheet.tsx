import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, chatService } from '../services/firestore';
import type { Character, Campaign } from '../types';
import { FiSave, FiPlus, FiMinus, FiChevronDown, FiChevronUp, FiDribbble, FiChevronLeft, FiSettings, FiEye, FiEyeOff, FiHeart, FiZap, FiX, FiEdit2, FiLoader, FiCheck } from 'react-icons/fi';
import Modal from '../components/Modal';
import { useAutoSave } from '../hooks/useAutoSave';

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
const TextAreaInput: React.FC<{ label: string; value: string; onUpdate: (newValue: string) => void; rows?: number; onBlur?: () => void }> = ({ label, value, onUpdate, rows = 3, onBlur }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.max(textarea.scrollHeight, rows * 24)}px`;
    }
  }, [rows]);

  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  return (
    <div>
      <label className="font-semibold text-white mb-2 block">{label}</label>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => {
          onUpdate(e.target.value);
          adjustHeight();
        }}
        onBlur={onBlur}
        className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2] resize-none overflow-hidden"
        style={{ minHeight: `${rows * 24}px` }}
      />
    </div>
  );
};

// const ResourceDisplay: React.FC<{ 
//   label: string; 
//   current: number; 
//   max: number; 
//   onCurrentUpdate: (newValue: number) => void;
//   onMaxUpdate: (newMax: number) => void;
//   isOwner: boolean;
// }> = ({ label, current, max, onCurrentUpdate, onMaxUpdate, isOwner }) => {
//   const [isEditingMax, setIsEditingMax] = useState(false);
//   const [newMax, setNewMax] = useState(max);

//   const handleSaveMax = () => {
//     onMaxUpdate(newMax);
//     setIsEditingMax(false);
//   };

//   const percentage = max > 0 ? (current / max) * 100 : 0;

//   return (
//     <div>
//       <div className="flex items-center justify-between mb-2">
//         <div className="flex items-center gap-2">
//            <label className="font-semibold">{label}</label>
//            {isOwner && <button onClick={() => setIsEditingMax(!isEditingMax)} className="text-gray-400 hover:text-white"><FiSettings size={14}/></button>}
//         </div>
//         <span className="font-semibold text-lg">{`${current} / ${max}`}</span>
//       </div>
//       {isEditingMax ? (
//         <div className="flex items-center gap-2">
//           <input 
//             type="number" 
//             value={newMax} 
//             onChange={e => setNewMax(parseInt(e.target.value) || 0)} 
//             className={`${numberInputStyle} w-24`}
//           />
//           <button onClick={handleSaveMax} className="px-3 py-2 rounded-md bg-lilac text-white text-sm">Salvar</button>
//         </div>
//       ) : (
//         <div className="w-full bg-[#231F32] rounded-full h-2.5">
//           <div className="bg-lilac h-2.5 rounded-full" style={{ width: `${percentage}%` }}></div>
//         </div>
//       )}
//       {isOwner && (
//         <div className="flex items-center justify-end gap-2 mt-2">
//             <button onClick={() => onCurrentUpdate(current - 1)} className="p-1 rounded-full bg-white/10 text-white hover:bg-white/20"><FiMinus size={16} /></button>
//             <button onClick={() => onCurrentUpdate(current + 1)} className="p-1 rounded-full bg-white/10 text-white hover:bg-white/20"><FiPlus size={16} /></button>
//         </div>
//       )}
//     </div>
//   );
// };

const NumberInput: React.FC<{ label: string; value: number; onUpdate: (newValue: number) => void; onBlur?: () => void; }> = ({ label, value, onUpdate, onBlur }) => (
    <div className="flex items-center justify-between">
        <label className="font-semibold">{label}</label>
        <input 
            type="number" 
            value={value}
            onChange={(e) => onUpdate(parseInt(e.target.value, 10))}
            onBlur={onBlur}
            className={numberInputStyle}
        />
    </div>
);

const SelectInput: React.FC<{ label: string; value: string; options: string[]; onUpdate: (newValue: string) => void; onBlur?: () => void; }> = ({ label, value, options, onUpdate, onBlur}) => (
  <div className="flex items-center justify-between">
    <label className="font-semibold">{label}</label>
    <select
      value={value}
      onChange={e => onUpdate(e.target.value)}
      onBlur={onBlur}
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

// Helper functions for new Recursos section
const calculateMaxFerimentos = (corpoValue: number, modifier: number = 0) => {
  return 4 + Math.floor(corpoValue / 2) + modifier;
};

const calculateMaxEstresse = (almaValue: number, modifier: number = 0) => {
  return 4 + almaValue + modifier;
};

const getFerimentosCondition = (current: number, max: number) => {
  if (current <= max) return { text: 'Saudável', color: 'text-green-400' };
  const over = current - max;
  if (over <= 4) return { text: 'Inconsciente', color: 'text-red-400' };
  return { text: 'Morto', color: 'text-red-600' };
};

const getEstresseCondition = (current: number, max: number) => {
  if (current <= max) return { text: 'Saudável', color: 'text-green-400' };
  const over = current - max;
  if (over <= 5) return { text: 'Cansado', color: 'text-yellow-400' };
  if (over <= 8) return { text: 'Exausto', color: 'text-orange-400' };
  return { text: 'Esgotado', color: 'text-red-400' };
};

// New StatBar component for Recursos section
const StatBar: React.FC<{ 
  type: 'estresse' | 'ferimentos';
  current: number;
  max: number;
  label: string;
  color: string;
  condition?: { text: string; color: string };
  onIncrement: () => void;
  onDecrement: () => void;
  onOpenConfig: () => void;
  isOwner: boolean;
}> = ({ type, current, max, label, color, condition, onIncrement, onDecrement, onOpenConfig, isOwner }) => {
  const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const isOverMax = current > max;
  
  const isDecrementDisabled = current <= 0;
  const isIncrementDisabled = type === 'ferimentos' && current >= max + 4;

  return (
    <div className="bg-[#1A1625] rounded-lg p-5 border border-gold/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-gold flex items-center gap-2 playfair-display">
            {type === 'ferimentos' ? <FiHeart className="text-red-400" /> : <FiZap className="text-yellow-400" />}
            {label}
          </h3>
          {isOwner && (
            <button
              onClick={onOpenConfig}
              className="p-1 text-gold hover:text-gold/80 rounded-full hover:bg-gold/20 transition-colors"
              title={`Modificar ${label}`}
            >
              <FiSettings size={16} />
            </button>
          )}
        </div>
        {condition && (
          <span className={`text-sm font-semibold ${condition.color}`}>
            {condition.text}
          </span>
        )}
      </div>
      
             <div className="flex items-center gap-3">
         {/* Decrement Button */}
         {isOwner && (
           <button
             onClick={onDecrement}
             className={`w-8 h-8 rounded-full flex items-center justify-center transition font-bold ${
               isDecrementDisabled 
                 ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                 : 'bg-gold text-[#0D0B14] hover:bg-opacity-90'
             }`}
             disabled={isDecrementDisabled}
           >
             <FiMinus size={16} />
           </button>
         )}

         {/* Progress Bar */}
         <div className="flex-1 relative">
           <div className="w-full h-8 bg-[#231F32] rounded-lg border border-gold/40 overflow-hidden relative">
             {/* Main fill */}
             <div 
               className={`h-full ${color} transition-all duration-300`}
               style={{ width: `${percentage}%` }}
             />
             {/* Current value display - properly centered */}
             <div className="absolute inset-0 flex items-center justify-center h-full">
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
           {/* Formula display */}
           <div className="text-xs text-gray-500 mt-1 text-center">
             {type === 'estresse' 
               ? `Máximo = 4 + Alma`
               : `Máximo = 4 + Corpo÷2`
             }
           </div>
         </div>

         {/* Increment Button */}
         {isOwner && (
           <button
             onClick={onIncrement}
             className={`w-8 h-8 rounded-full flex items-center justify-center transition font-bold ${
               isIncrementDisabled 
                 ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                 : 'bg-gold text-[#0D0B14] hover:bg-opacity-90'
             }`}
             disabled={isIncrementDisabled}
           >
             <FiPlus size={16} />
           </button>
         )}
       </div>
    </div>
  );
};

// Marcas de Crescimento section inspired by CharacterSheet.tsx
const CheckboxCounter: React.FC<{ value: number; max?: number; onChange: (value: number) => void; isOwner: boolean; }> = ({ value, max = 5, onChange, isOwner }) => (
  <div className="flex gap-1">
    {[...Array(max)].map((_, i) => (
      <button
        key={i}
        onClick={() => isOwner ? onChange(i + 1 === value ? i : i + 1) : undefined}
        className={`w-6 h-6 border-2 border-gold rounded ${
          i < value ? 'bg-gold' : 'bg-transparent'
        } ${isOwner ? 'hover:bg-gold/50 transition cursor-pointer' : 'cursor-default'}`}
        disabled={!isOwner}
      />
    ))}
  </div>
);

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
    <div className="fixed bottom-4 right-4 z-30 w-80 sm:w-96 max-w-[calc(100vw-2rem)]">
      <div className="bg-[#1A1625] rounded-xl p-3 md:p-4 border border-gold/40 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-lg font-bold text-gold playfair-display">Resultados dos Dados</h4>
          {campaignInfo && (
            <span className="text-xs bg-green-600 text-white px-2 py-1 rounded-full">
              Em Campanha
            </span>
          )}
        </div>
        
        <div className="space-y-2 md:space-y-3 max-h-60 md:max-h-80 overflow-y-auto">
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

const CollapsibleSectionCard: React.FC<{ 
  title: React.ReactNode; 
  children: React.ReactNode; 
  className?: string; 
  defaultOpen?: boolean;
  rightIcon?: React.ReactNode;
  onRightIconClick?: () => void;
}> = ({ title, children, className, defaultOpen = false, rightIcon, onRightIconClick }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`bg-[#1A1625] rounded-lg ${className}`}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full flex items-center justify-between p-5 text-left transition-colors"
      >
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-gold playfair-display">{title}</h3>
          {rightIcon && onRightIconClick && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRightIconClick();
              }}
              className="p-1 text-gold hover:text-gold/80 rounded-full hover:bg-gold/20 transition-colors"
            >
              {rightIcon}
            </button>
          )}
        </div>
        <div className="text-gold hover:text-gold/80">
          {isOpen ? <FiChevronUp /> : <FiChevronDown />}
        </div>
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

// View mode component - shows only selected particles
const MagicCardViewer: React.FC<{
  title: string;
  cards: { id: string; name: string; abbr: string; requiredLevel?: number }[];
  selectedCards: string[];
  characterLevel?: number;
  isComplements?: boolean;
}> = ({ title, cards, selectedCards, characterLevel, isComplements = false }) => {
  
  // Filter complements based on character level
  const availableCards = isComplements && characterLevel 
    ? cards.filter(card => !card.requiredLevel || card.requiredLevel <= characterLevel)
    : cards;

  // Get only selected cards from available cards
  const selectedAvailableCards = availableCards.filter(card => selectedCards.includes(card.id));

  return (
    <div>
      <h4 className="font-semibold text-white mb-3 text-md">{title}</h4>
      {selectedAvailableCards.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {selectedAvailableCards.map(card => (
            <div 
              key={card.id} 
              className="flex items-center space-x-2 bg-[#231F32] p-2 rounded-md border border-white/10"
            >
              <span className="text-sm text-gray-200">{card.name} ({card.abbr})</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">Nenhuma partícula selecionada</p>
      )}
      {isComplements && characterLevel && selectedAvailableCards.length > 0 && (
        <div className="mt-2 text-xs text-gray-500">
          {selectedAvailableCards.length} de {availableCards.length} complementos disponíveis
        </div>
      )}
    </div>
  );
};

// Edit mode component - shows all particles with checkboxes
const MagicCardSelector: React.FC<{
  title: string;
  cards: { id: string; name: string; abbr: string; requiredLevel?: number }[];
  selectedCards: string[];
  onToggle: (cardId: string) => void;
  characterLevel?: number;
  isComplements?: boolean;
}> = ({ title, cards, selectedCards, onToggle, characterLevel, isComplements = false }) => {
  
  // Filter complements based on character level
  const availableCards = isComplements && characterLevel 
    ? cards.filter(card => !card.requiredLevel || card.requiredLevel <= characterLevel)
    : cards;

  return (
    <div>
      <h4 className="font-semibold text-white mb-3 text-md">{title}</h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {availableCards.map(card => (
          <label key={card.id} className="flex items-center space-x-2 bg-[#231F32] p-2 rounded-md cursor-pointer hover:bg-white/10 transition-colors">
            <input
              type="checkbox"
              checked={selectedCards.includes(card.id)}
              onChange={() => onToggle(card.id)}
              className="h-4 w-4 rounded bg-white/20 text-[#8A63D2] border-gray-500 focus:ring-[#8A63D2]"
            />
            <span className="text-sm">{card.name} ({card.abbr})</span>
          </label>
        ))}
      </div>
      {isComplements && characterLevel && (
        <div className="mt-2 text-xs text-gray-500">
          Nível {characterLevel}: {availableCards.length} complemento{availableCards.length !== 1 ? 's' : ''} disponível{availableCards.length !== 1 ? 'eis' : ''}
        </div>
      )}
    </div>
  );
};

export default function NewCharacterSheet() {
  const { characterId } = useParams<{ characterId: string }>();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract URL search parameters
  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const campaignIdParam = searchParams.get('campaignId');
  const addAsNpcParam = searchParams.get('addAsNpc');
  const nameParam = searchParams.get('name');
  const returnToParam = searchParams.get('returnTo');

  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRollPublic, setIsRollPublic] = useState(true);
  
  // Character creation state
  const [isCreating, setIsCreating] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState(nameParam || '');
  const [showNameModal, setShowNameModal] = useState(false);
  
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
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  
  // Threshold modal state
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [thresholdType, setThresholdType] = useState<'ferimentos' | 'estresse'>('ferimentos');
  const [thresholdModifier, setThresholdModifier] = useState(0);
  
  // Magic particles section mode state
  const [isParticlesEditMode, setIsParticlesEditMode] = useState(false);

  // Check if this is a new character creation
  const isNewCharacter = characterId === 'new';

  // Auto-save hook - MUST be called before any conditional returns to maintain hook order
  const { isSaving, isSuccess, error: autoSaveError, forceSave } = useAutoSave({
    characterId: character?.id || null,
    character,
    isOwner: user?.id === character?.userId,
  });

  useEffect(() => {
    if (isNewCharacter) {
      // This is a new character creation - always show modal first
      setShowNameModal(true);
      setLoading(false);
      return;
    }

    if (!characterId) {
      setError("ID do personagem não encontrado.");
      setLoading(false);
      return;
    }

    const unsubscribe = characterService.onCharacterChange(characterId, (char: Character | null) => {
      if (char) {
        setCharacter(char);
        
        // Load campaign info if character is in a campaign or if campaignId is in URL
        const effectiveCampaignId = char.campaignId || campaignIdParam;
        if (effectiveCampaignId) {
          campaignService.getById(effectiveCampaignId).then((campaign) => {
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
  }, [characterId, isNewCharacter, campaignIdParam]);

  const handleCreateCharacter = async (name: string) => {
    if (!user || !name.trim()) return;
    
    try {
      setIsCreating(true);
      setLoading(true);
      
      const newCharacterId = await characterService.createDefault(user.id, name.trim());
      
      // If this is for NPC creation, add to campaign and set as NPC
      if (addAsNpcParam === 'true' && campaignIdParam) {
        await characterService.update(newCharacterId, { campaignId: '' }); // Don't add as player character
        
        // Add to campaign's NPC list
        const campaign = await campaignService.getById(campaignIdParam);
        if (campaign) {
          const updatedNpcIds = [...(campaign.npcIds || []), newCharacterId];
          await campaignService.update(campaignIdParam, { npcIds: updatedNpcIds });
        }
      } else if (campaignIdParam) {
        // Regular character added to campaign
        await characterService.update(newCharacterId, { campaignId: campaignIdParam });
      }
      
      // Navigate to the character sheet with the new ID
      navigate(`/characters/${newCharacterId}${location.search}`, { replace: true });
    } catch (error) {
      console.error('Error creating character:', error);
      setError('Erro ao criar personagem');
      setLoading(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCharacterName.trim()) {
      setShowNameModal(false);
      handleCreateCharacter(newCharacterName.trim());
    }
  };

  // Remove old save function - now handled by auto-save

  const handleNameEdit = () => {
    if (!character) return;
    setTempName(character.nome);
    setIsEditingName(true);
  };

  const handleNameSave = async () => {
    if (!character || !tempName.trim()) return;
    
    setCharacter(prev => prev ? { ...prev, nome: tempName.trim() } : null);
    setIsEditingName(false);
    
    // Auto-save will handle the name change automatically
  };

  const handleNameCancel = () => {
    setIsEditingName(false);
    setTempName('');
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
        let rollerDisplayName = user!.displayName || 'Jogador';
        if (campaignInfo && user!.id === campaignInfo.gmId) {
            rollerDisplayName = 'GM';
        }
        const characterName = character.nome || 'Personagem';
        const formattedAuthor = `${characterName} (${rollerDisplayName})`;
        
        const messageData: {
          userId: string;
          userName: string;
          message: string;
          type: 'dice' | 'private-dice';
          diceResult: {
            dice1: number;
            dice2: number;
            bonus: number;
            total: number;
            attribute: string;
          };
          isPrivate: boolean;
          targetUserId?: string;
        } = {
          userId: user!.id,
          userName: formattedAuthor,
          message: `rolou ${attributeName}`,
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
        
        await chatService.sendMessage(campaignInfo.id!, messageData as any);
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
        let rollerDisplayName = user!.displayName || 'Jogador';
        if (campaignInfo && user!.id === campaignInfo.gmId) {
            rollerDisplayName = 'GM';
        }
        const characterName = character.nome || 'Personagem';
        const formattedAuthor = `${characterName} (${rollerDisplayName})`;
        
        const messageData: {
          userId: string;
          userName: string;
          message: string;
          type: 'dice' | 'private-dice';
          diceResult: {
            dice1: number;
            dice2: number;
            bonus: number;
            total: number;
            attribute: string;
          };
          isPrivate: boolean;
          targetUserId?: string;
        } = {
          userId: user!.id,
          userName: formattedAuthor,
          message: `rolou dados customizados`,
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
        
        await chatService.sendMessage(campaignInfo.id!, messageData as any);
      } catch (error) {
        console.error('Error sending custom dice roll to campaign chat:', error);
      }
    }
  };

  const handleAttributeChange = (attr: 'alma' | 'corpo' | 'mente', value: number) => {
    setCharacter(prev => prev ? { ...prev, atributos: { ...prev.atributos, [attr]: value } } : null);
  };

  // const handleStatChange = (stat: 'ferimentos' | 'fadiga', type: 'current' | 'max', value: number) => {
  //   setCharacter(prev => {
  //       if (!prev) return null;
  //       return {
  //           ...prev,
  //           [stat]: {
  //               ...prev[stat],
  //               [type]: value
  //           }
  //       };
  //   });
  // };
  
  const handleInfoChange = (field: 'anoEscolar' | 'nivel' | 'idade' | 'dadosEmpenho', value: number | string) => {
    // If changing level, manage complement cards automatically
    if (field === 'nivel' && typeof value === 'number') {
      setCharacter(prev => {
        if (!prev) return null;
        
        const newLevel = value;
        const oldLevel = prev.nivel;
        let newSelectedCards = [...prev.selectedCards];
        
        // Get complement cards that should be available at the new level
        const availableComplements = magicCardsData.complementos
          .filter(card => !card.requiredLevel || card.requiredLevel <= newLevel)
          .map(card => card.id);
        
        // Get complement cards that were available at the old level
        const oldAvailableComplements = magicCardsData.complementos
          .filter(card => !card.requiredLevel || card.requiredLevel <= oldLevel)
          .map(card => card.id);
        
        if (newLevel > oldLevel) {
          // Level up: automatically add new complement cards
          const newComplements = availableComplements.filter(id => !oldAvailableComplements.includes(id));
          newSelectedCards = [...newSelectedCards, ...newComplements];
        } else if (newLevel < oldLevel) {
          // Level down: remove complement cards that are no longer available
          newSelectedCards = newSelectedCards.filter(cardId => {
            const card = magicCardsData.complementos.find(c => c.id === cardId);
            return !card || !card.requiredLevel || card.requiredLevel <= newLevel;
          });
        }
        
        return { 
          ...prev, 
          [field]: value,
          selectedCards: newSelectedCards
        };
      });
    } else {
      setCharacter(prev => prev ? { ...prev, [field]: value } : null);
    }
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

  // Helper functions for resources
  const incrementValue = (type: 'estresse' | 'ferimentos') => {
    if (!character) return;
    
    setCharacter(prev => {
      if (!prev) return null;
      const currentField = type === 'estresse' ? 'fadiga' : 'ferimentos';
      const current = prev[currentField].current;
      const max = prev[currentField].max;
      
      // For ferimentos, allow going over max up to max + 4 for "morto" state
      if (type === 'ferimentos' && current >= max + 4) {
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
    if (!character) return;
    
    setCharacter(prev => {
      if (!prev) return null;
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

  const openThresholdModal = (type: 'ferimentos' | 'estresse') => {
    if (!character) return;
    
    setThresholdType(type);
    const currentModifier = type === 'ferimentos' 
      ? (character.ferimentos.modifier || 0)
      : (character.fadiga.modifier || 0);
    setThresholdModifier(currentModifier);
    setShowThresholdModal(true);
  };

  const applyThresholdModifier = () => {
    if (!character) return;
    
    setCharacter(prev => {
      if (!prev) return null;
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
          current: prev[field].current
        }
      };
    });
    setShowThresholdModal(false);
  };

  // Auto-update max values when attributes change
  useEffect(() => {
    if (character?.atributos) {
      const newMaxFerimentos = calculateMaxFerimentos(
        character.atributos.corpo,
        character.ferimentos.modifier || 0
      );
      const newMaxEstresse = calculateMaxEstresse(
        character.atributos.alma,
        character.fadiga.modifier || 0
      );
      
      setCharacter(prev => {
        if (!prev) return null;
        return {
          ...prev,
          ferimentos: { ...prev.ferimentos, max: newMaxFerimentos },
          fadiga: { ...prev.fadiga, max: newMaxEstresse }
        };
      });
    }
  }, [character?.atributos.corpo, character?.atributos.alma, character?.ferimentos.modifier, character?.fadiga.modifier]);

  // Auto-manage complement cards based on character level when first loaded
  useEffect(() => {
    if (character && character.nivel) {
      const availableComplements = magicCardsData.complementos
        .filter(card => !card.requiredLevel || card.requiredLevel <= character.nivel)
        .map(card => card.id);
      
      // Check if character has all available complement cards
      const missingComplements = availableComplements.filter(id => !character.selectedCards.includes(id));
      
      // Check if character has any complement cards they shouldn't have
      const invalidComplements = character.selectedCards.filter(cardId => {
        const card = magicCardsData.complementos.find(c => c.id === cardId);
        return card && card.requiredLevel && card.requiredLevel > character.nivel;
      });
      
      // Update if there are missing or invalid complement cards
      if (missingComplements.length > 0 || invalidComplements.length > 0) {
        setCharacter(prev => {
          if (!prev) return null;
          
          let newSelectedCards = [...prev.selectedCards];
          
          // Add missing complement cards
          newSelectedCards = [...newSelectedCards, ...missingComplements];
          
          // Remove invalid complement cards
          newSelectedCards = newSelectedCards.filter(cardId => !invalidComplements.includes(cardId));
          
          return {
            ...prev,
            selectedCards: newSelectedCards
          };
        });
      }
    }
  }, [character?.nivel]); // Only run when character level changes or is first loaded
  
  // Determine the correct back link based on redirect parameters
  const getBackLink = () => {
    if (redirectParam === 'campaign-manage' && campaignIdParam) {
      return `/campaigns/${campaignIdParam}/manage`;
    } else if (returnToParam === 'campaign' && campaignInfo?.id) {
      return `/campaigns/${campaignInfo.id}`;
    } else if (campaignInfo?.id) {
      return `/campaigns/${campaignInfo.id}`;
    }
    return '/dashboard';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-lg">
            {isCreating ? 'Criando personagem...' : 'Carregando personagem...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || (!character && !isNewCharacter)) {
    return (
      <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Erro</h1>
          <p className="text-lg mb-4">{error || "Personagem não encontrado"}</p>
          <Link 
            to="/dashboard" 
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#8A63D2] text-white rounded-lg hover:bg-[#7B58BC] transition-colors"
          >
            <FiChevronLeft /> Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Don't render the character sheet if we're still in character creation mode
  if (isNewCharacter && !character) {
    return (
      <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-lg">Preparando criação de personagem...</p>
        </div>
      </div>
    );
  }

  // At this point, character should not be null due to our early returns above
  if (!character) {
    throw new Error('Character should not be null at this point');
  }

  const isOwner = user?.id === character.userId;

  const anoEscolarOptions = ["1", "2", "3", "Graduação 1", "Graduação 2", "Graduado"];

  // const nivelOptions = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: `Nível ${i + 1}` }));

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      {/* Prevent zoom on mobile */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      
      <nav className="fixed w-full z-30 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <Link to={getBackLink()} className="text-white p-2 rounded-full hover:bg-white/10 transition-colors" title="Voltar ao Dashboard">
              <FiChevronLeft size={20} />
            </Link>
            <div className="min-w-0 flex-1">
              {isEditingName ? (
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNameSave();
                    if (e.key === 'Escape') handleNameCancel();
                  }}
                  className="text-lg sm:text-xl font-bold bg-transparent border-b-2 border-etmos-gold text-white focus:outline-none focus:border-etmos-gold/80 min-w-0 flex-1 font-cinzel"
                  autoFocus
                />
              ) : (
                <h1 className="text-lg sm:text-xl font-bold text-white truncate flex-1 min-w-0 font-cinzel">{character.nome}</h1>
              )}
              <p className="text-xs text-gray-400 hidden sm:block">
                  {character.anoEscolar} • Nível {character.nivel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsRollPublic(!isRollPublic)} 
              className="flex items-center gap-1 sm:gap-2 text-sm px-2 sm:px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
              title={isRollPublic ? 'Rolagens Públicas' : 'Rolagens Privadas'}
            >
              {isRollPublic ? <FiEye size={16}/> : <FiEyeOff size={16}/>}
              <span className="hidden sm:inline">{isRollPublic ? 'Público' : 'Privado'}</span>
            </button>
            {isOwner && !isEditingName && (
              <button 
                onClick={handleNameEdit} 
                className="flex items-center gap-1 sm:gap-2 text-sm px-2 sm:px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
                title="Editar nome"
              >
                <FiEdit2 size={16}/>
                <span className="hidden sm:inline">Editar</span>
              </button>
            )}
            {isOwner && isEditingName && (
              <>
                <button 
                  onClick={handleNameSave} 
                  className="flex items-center gap-1 sm:gap-2 text-sm px-2 sm:px-3 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white transition-colors"
                  title="Salvar nome"
                >
                  <FiSave size={16}/>
                  <span className="hidden sm:inline">Salvar</span>
                </button>
                <button 
                  onClick={handleNameCancel} 
                  className="flex items-center gap-1 sm:gap-2 text-sm px-2 sm:px-3 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white transition-colors"
                  title="Cancelar edição"
                >
                  <FiX size={16}/>
                  <span className="hidden sm:inline">Cancelar</span>
                </button>
              </>
            )}
            {isOwner && (
              <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-md bg-[#1A1625] text-white text-sm font-semibold border border-white/10" title={isSaving ? "Salvando..." : isSuccess ? "Salvo com sucesso" : autoSaveError ? "Erro ao salvar" : "Auto-salvamento ativo"}>
                {isSaving ? (
                  <>
                    <FiLoader className="animate-spin" size={16}/>
                    <span className="hidden sm:inline">Salvando...</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <FiCheck className="text-green-400" size={16}/>
                    <span className="hidden sm:inline text-green-400">Salvo</span>
                  </>
                ) : autoSaveError ? (
                  <>
                    <FiX className="text-red-400" size={16}/>
                    <span className="hidden sm:inline text-red-400">Erro</span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                    <span className="hidden sm:inline text-gray-400">Auto-save</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="content-safe pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8">
            
            {/* Left Fixed Column */}
            <div className="md:col-span-4 lg:col-span-3">
               <div className="md:sticky md:top-20 space-y-4 md:space-y-8">
                <SectionCard title="Informações Básicas">
                  {isOwner 
                    ? <SelectInput label="Ano Escolar" value={String(character.anoEscolar)} options={anoEscolarOptions} onUpdate={(v) => handleInfoChange('anoEscolar', v)} onBlur={forceSave} /> 
                    : <StatDisplay label="Ano Escolar" value={`${character.anoEscolar}º Ano`} />
                  }
                  {isOwner ? <NumberInput label="Nível" value={character.nivel} onUpdate={(v) => handleInfoChange('nivel', v as number)} onBlur={forceSave} /> : <StatDisplay label="Nível" value={character.nivel} />}
                  {isOwner ? <NumberInput label="Idade" value={character.idade} onUpdate={(v) => handleInfoChange('idade', v as number)} onBlur={forceSave} /> : <StatDisplay label="Idade" value={character.idade} />}
                  {isOwner ? <NumberInput label="Dados de Empenho" value={character.dadosEmpenho} onUpdate={(v) => handleInfoChange('dadosEmpenho', v as number)} onBlur={forceSave} /> : <StatDisplay label="Dados de Empenho" value={character.dadosEmpenho} />}
                </SectionCard>

                <SectionCard title="Atributos">
                   <AttributeInput label="Alma" value={character.atributos.alma} onUpdate={(v) => handleAttributeChange('alma', v)} onRoll={() => handleAttributeRoll(character.atributos.alma, 'Alma')} isOwner={isOwner}/>
                   <AttributeInput label="Corpo" value={character.atributos.corpo} onUpdate={(v) => handleAttributeChange('corpo', v)} onRoll={() => handleAttributeRoll(character.atributos.corpo, 'Corpo')} isOwner={isOwner}/>
                   <AttributeInput label="Mente" value={character.atributos.mente} onUpdate={(v) => handleAttributeChange('mente', v)} onRoll={() => handleAttributeRoll(character.atributos.mente, 'Mente')} isOwner={isOwner}/>
                </SectionCard>

                 <SectionCard title="Rolagem Customizada">
                    <CustomDiceRoller onRoll={handleCustomRoll} isPublic={isRollPublic} />
                </SectionCard>
               </div>
            </div>

            {/* Right Scrollable Column */}
            <div className="md:col-span-8 lg:col-span-9 space-y-4 md:space-y-8">
               {/* Recursos Section */}
               <SectionCard title="Recursos">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <StatBar
                     type="estresse"
                     current={character.fadiga.current}
                     max={calculateMaxEstresse(character.atributos.alma, character.fadiga.modifier || 0)}
                     label="Estresse"
                     color="bg-yellow-500"
                     condition={getEstresseCondition(character.fadiga.current, calculateMaxEstresse(character.atributos.alma, character.fadiga.modifier || 0))}
                     onIncrement={() => incrementValue('estresse')}
                     onDecrement={() => decrementValue('estresse')}
                     onOpenConfig={() => openThresholdModal('estresse')}
                     isOwner={isOwner}
                   />
                   <StatBar
                     type="ferimentos"
                     current={character.ferimentos.current}
                     max={calculateMaxFerimentos(character.atributos.corpo, character.ferimentos.modifier || 0)}
                     label="Ferimentos"
                     color="bg-red-500"
                     condition={getFerimentosCondition(character.ferimentos.current, calculateMaxFerimentos(character.atributos.corpo, character.ferimentos.modifier || 0))}
                     onIncrement={() => incrementValue('ferimentos')}
                     onDecrement={() => decrementValue('ferimentos')}
                     onOpenConfig={() => openThresholdModal('ferimentos')}
                     isOwner={isOwner}
                   />
                 </div>
               </SectionCard>

               <CollapsibleSectionCard title="Conceito do Personagem">
                <TextAreaInput label="Básicos" value={character.conceito.basicos} onUpdate={(v) => handleConceptChange('basicos', v)} onBlur={forceSave} />
                <TextAreaInput label="Aparência" value={character.conceito.aparencia} onUpdate={(v) => handleConceptChange('aparencia', v)} onBlur={forceSave} />
                <TextAreaInput label="Valores" value={character.conceito.valores} onUpdate={(v) => handleConceptChange('valores', v)} onBlur={forceSave} />
                <TextAreaInput label="Futuro" value={character.conceito.futuro} onUpdate={(v) => handleConceptChange('futuro', v)} onBlur={forceSave} />
              </CollapsibleSectionCard>

              <CollapsibleSectionCard title="Habilidades & Inventário">
                <TextAreaInput label="Origens" value={character.habilidades.origens} onUpdate={(v) => handleHabilidadesChange('origens', v)} onBlur={forceSave} />
                <TextAreaInput label="Práticas" value={character.habilidades.praticas} onUpdate={(v) => handleHabilidadesChange('praticas', v)} onBlur={forceSave} />
                <TextAreaInput label="Teóricas" value={character.habilidades.teoricas} onUpdate={(v) => handleHabilidadesChange('teoricas', v)} onBlur={forceSave} />
                <TextAreaInput label="Inventário" value={character.habilidades.inventario} onUpdate={(v) => handleHabilidadesChange('inventario', v)} rows={5} onBlur={forceSave} />
              </CollapsibleSectionCard>

              <CollapsibleSectionCard title="Marcas de Crescimento">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-[#231F32] rounded-lg p-4">
                    <h4 className="text-lg font-bold text-gold mb-4 playfair-display">Físico</h4>
                    <CheckboxCounter
                      value={character.marcosCrescimento.fisico.filter(Boolean).length}
                      max={5}
                      onChange={(value: number) => setCharacter(prev => prev ? ({
                        ...prev,
                        marcosCrescimento: { 
                          ...prev.marcosCrescimento, 
                          fisico: Array(5).fill(false).map((_, i) => i < value) 
                        }
                      }) : null)}
                      isOwner={isOwner}
                    />
                  </div>
                  <div className="bg-[#231F32] rounded-lg p-4">
                    <h4 className="text-lg font-bold text-gold mb-4 playfair-display">Mental</h4>
                    <CheckboxCounter
                      value={character.marcosCrescimento.mental.filter(Boolean).length}
                      max={5}
                      onChange={(value: number) => setCharacter(prev => prev ? ({
                        ...prev,
                        marcosCrescimento: { 
                          ...prev.marcosCrescimento, 
                          mental: Array(5).fill(false).map((_, i) => i < value) 
                        }
                      }) : null)}
                      isOwner={isOwner}
                    />
                  </div>
                  <div className="bg-[#231F32] rounded-lg p-4">
                    <h4 className="text-lg font-bold text-gold mb-4 playfair-display">Emocional</h4>
                    <CheckboxCounter
                      value={character.marcosCrescimento.emocional.filter(Boolean).length}
                      max={5}
                      onChange={(value: number) => setCharacter(prev => prev ? ({
                        ...prev,
                        marcosCrescimento: { 
                          ...prev.marcosCrescimento, 
                          emocional: Array(5).fill(false).map((_, i) => i < value) 
                        }
                      }) : null)}
                      isOwner={isOwner}
                    />
                  </div>
                </div>
              </CollapsibleSectionCard>

              <CollapsibleSectionCard 
                title="Partículas Mágicas"
                rightIcon={isOwner ? <FiSettings size={16} /> : undefined}
                onRightIconClick={isOwner ? () => setIsParticlesEditMode(!isParticlesEditMode) : undefined}
              >
                {isParticlesEditMode ? (
                  // Edit mode - show full selector with checkboxes
                  <>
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
                      characterLevel={character.nivel}
                      isComplements={true}
                    />
                  </>
                ) : (
                  // View mode - show only selected particles
                  <>
                    <MagicCardViewer 
                      title="Funções"
                      cards={magicCardsData.funcoes}
                      selectedCards={character.selectedCards}
                    />
                    <MagicCardViewer 
                      title="Objetos"
                      cards={magicCardsData.objetos}
                      selectedCards={character.selectedCards}
                    />
                    <MagicCardViewer 
                      title="Características"
                      cards={magicCardsData.caracteristicas}
                      selectedCards={character.selectedCards}
                    />
                    <MagicCardViewer 
                      title="Complementos"
                      cards={magicCardsData.complementos}
                      selectedCards={character.selectedCards}
                      characterLevel={character.nivel}
                      isComplements={true}
                    />
                  </>
                )}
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

      {/* Threshold Modifier Modal */}
      {showThresholdModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1A1625] rounded-xl p-6 border border-gold/40 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gold mb-4 playfair-display">
              Modificar {thresholdType === 'ferimentos' ? 'Ferimentos' : 'Estresse'}
            </h3>
            <div className="mb-4">
              <p className="text-gray-300 mb-2">
                Valor base: {thresholdType === 'ferimentos' 
                  ? calculateMaxFerimentos(character?.atributos.corpo || 0, 0)
                  : calculateMaxEstresse(character?.atributos.alma || 0, 0)}
              </p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setThresholdModifier(prev => prev - 1)}
                  className="w-8 h-8 rounded-full bg-gold text-[#0D0B14] flex items-center justify-center hover:bg-opacity-90 transition"
                >
                  <FiMinus size={16} />
                </button>
                <span className="text-2xl font-bold text-gold w-12 text-center">
                  {thresholdModifier > 0 ? `+${thresholdModifier}` : thresholdModifier}
                </span>
                <button
                  onClick={() => setThresholdModifier(prev => prev + 1)}
                  className="w-8 h-8 rounded-full bg-gold text-[#0D0B14] flex items-center justify-center hover:bg-opacity-90 transition"
                >
                  <FiPlus size={16} />
                </button>
              </div>
              <p className="text-gray-400 text-sm mt-2">
                Novo máximo: {thresholdType === 'ferimentos' 
                  ? calculateMaxFerimentos(character?.atributos.corpo || 0, thresholdModifier || 0)
                  : calculateMaxEstresse(character?.atributos.alma || 0, thresholdModifier || 0)}
              </p>
              <p className="text-gray-400 text-sm mt-1">
                Modificador atual: {thresholdType === 'ferimentos' 
                  ? (character?.ferimentos.modifier || 0)
                  : (character?.fadiga.modifier || 0)}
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
                className="px-4 py-2 rounded-lg bg-gold text-[#0D0B14] hover:bg-opacity-90 transition"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Character Name Modal */}
      <Modal
        isOpen={showNameModal}
        onClose={() => setShowNameModal(false)}
        title="Criar Novo Personagem"
      >
        <form onSubmit={handleNameSubmit} className="space-y-4">
          <div>
            <label htmlFor="characterName" className="block text-sm font-medium text-gray-300 mb-2">
              Nome do Personagem
            </label>
            <input
              id="characterName"
              type="text"
              value={newCharacterName}
              onChange={(e) => setNewCharacterName(e.target.value)}
              className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
              placeholder="Digite o nome do personagem"
              required
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button 
              type="button" 
              onClick={() => setShowNameModal(false)} 
              className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 rounded-md bg-lilac text-white font-bold hover:bg-[#7B58BC]"
              disabled={isCreating}
            >
              {isCreating ? 'Criando...' : 'Criar Personagem'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
} 