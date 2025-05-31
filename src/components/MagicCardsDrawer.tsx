import { useState } from 'react';
import { FiStar, FiMessageCircle, FiSettings } from 'react-icons/fi';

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

interface MagicCardsDrawerProps {
  selectedCards: Set<string>;
  onToggleCard?: (cardId: string) => void;
  mode: 'character' | 'master' | 'campaign';
  characters?: any[];
  selectedCharacter?: string;
  onCharacterSelect?: (characterId: string) => void;
  isGM?: boolean;
  cardSource?: 'character' | 'gm';
  onCardSourceChange?: (source: 'character' | 'gm') => void;
  onChatToggle?: () => void;
  campaignId?: string;
}

export default function MagicCardsDrawer({ 
  selectedCards, 
  onToggleCard,
  mode = 'character',
  characters = [],
  selectedCharacter,
  onCharacterSelect,
  isGM = false,
  cardSource,
  onCardSourceChange,
  onChatToggle,
  campaignId
}: MagicCardsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'funcoes' | 'objetos' | 'caracteristicas'>('funcoes');

  // Get all cards for reference
  const getAllCards = () => {
    return [...magicCardsData.funcoes, ...magicCardsData.objetos, ...magicCardsData.caracteristicas];
  };

  // Get selected cards as objects for character/campaign mode
  const getSelectedCardsAsObjects = () => {
    const allCards = getAllCards();
    return allCards.filter(card => selectedCards.has(card.id));
  };

  // Render card grid for master mode (with selection interface)
  const renderMasterCardGrid = (cards: any[]) => (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {cards.map((card) => {
        const cardId = card.id; // Use just the card ID, not prefixed
        const isSelected = selectedCards.has(cardId);
        
        return (
          <div
            key={cardId}
            onClick={() => onToggleCard && onToggleCard(cardId)}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', JSON.stringify(card));
              e.dataTransfer.effectAllowed = 'move';
            }}
            className={`
              p-3 rounded-lg border-2 cursor-pointer transition-all duration-200
              ${isSelected 
                ? 'bg-etmos-gold text-etmos-dark border-etmos-gold shadow-lg' 
                : 'bg-etmos-purple/50 text-white border-etmos-gold/40 hover:border-etmos-gold hover:bg-etmos-purple/70'
              }
            `}
          >
            <div className="text-center">
              <div className="text-lg font-bold mb-1">{card.abbr}</div>
              <div className="text-xs">{card.name}</div>
            </div>
          </div>
        );
      })}
    </div>
  );

  // Render selected cards for character/campaign mode (draggable)
  const renderSelectedCards = () => {
    const selectedCardsObjects = getSelectedCardsAsObjects();
    
    if (selectedCardsObjects.length === 0) {
      return (
        <div className="text-center text-gray-400 py-8">
          Nenhuma carta selecionada
        </div>
      );
    }

    return (
      <div className="grid grid-cols-3 gap-3">
        {selectedCardsObjects.map((card) => (
          <div
            key={card.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', JSON.stringify(card));
              e.dataTransfer.effectAllowed = 'move';
            }}
            className="bg-etmos-purple/80 rounded-lg p-4 border border-etmos-gold/40 cursor-grab active:cursor-grabbing hover:border-etmos-gold transition-all hover:scale-105"
          >
            <div className="text-center">
              <div className="text-lg font-bold text-etmos-gold mb-1">{card.abbr}</div>
              <div className="text-xs text-gray-300">{card.name}</div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-etmos-dark/90 backdrop-blur-md shadow-2xl border-l border-etmos-gold/30">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-etmos-gold/20">
        <div className="flex items-center gap-3">
          <FiStar className="text-etmos-gold" size={20} />
          <h3 className="text-lg font-bold text-etmos-gold">Cartas de Magia</h3>
        </div>
        <div className="flex items-center gap-2">
          {/* Config Icon - Only for GM
          {isGM && campaignId && (
            <a 
              href={`/campaigns/${campaignId}/manage`}
              className="text-etmos-gold hover:text-etmos-gold/80 p-1 rounded-full hover:bg-etmos-gold/20 transition-colors"
              title="Gerenciar Campanha"
            >
              <FiSettings size={20} />
            </a>
          )} */}
          {/* Switch to Chat Drawer */}
          {onChatToggle && (
            <button 
              onClick={onChatToggle} 
              className="text-etmos-gold hover:text-etmos-gold/80 p-1 rounded-full hover:bg-etmos-gold/20 transition-colors"
              title="Abrir Chat da Sessão"
            >
              <FiMessageCircle size={22} />
            </button>
          )}
        </div>
      </div>

      {/* Character Selector for Campaign Mode */}
      {mode === 'campaign' && characters.length > 0 && (
        <div className="p-4 border-b border-etmos-gold/30">
          <label className="block text-sm font-bold text-etmos-gold mb-2">Personagem</label>
          <select
            value={selectedCharacter || ''}
            onChange={(e) => onCharacterSelect && onCharacterSelect(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-etmos-purple text-white border border-etmos-gold/40"
          >
            <option value="">Selecione um personagem</option>
            {characters.map((character) => (
              <option key={character.id} value={character.id}>
                {character.nome}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Card Source Selector */}
      {(mode === 'campaign' || mode === 'master') && cardSource !== undefined && onCardSourceChange && (
        <div className="p-4 border-b border-etmos-gold/30">
          <label className="block text-sm font-bold text-etmos-gold mb-2">Fonte das Cartas</label>
          <div className="flex gap-2">
            <button
              onClick={() => onCardSourceChange('character')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                cardSource === 'character'
                  ? 'bg-etmos-gold text-etmos-dark'
                  : 'bg-etmos-purple text-white border border-etmos-gold/40 hover:border-etmos-gold'
              }`}
            >
              Personagem
            </button>
            {isGM && (
              <button
                onClick={() => onCardSourceChange('gm')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  cardSource === 'gm'
                    ? 'bg-etmos-gold text-etmos-dark'
                    : 'bg-etmos-purple text-white border border-etmos-gold/40 hover:border-etmos-gold'
                }`}
              >
                Mestre
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {((mode === 'master' && isGM) || (cardSource === 'gm' && isGM)) && (
          <>
            {/* Tabs for Master Mode */}
            <div className="flex border-b border-etmos-gold/30">
              {[
                { key: 'funcoes', label: 'Funções' },
                { key: 'objetos', label: 'Objetos' },
                { key: 'caracteristicas', label: 'Características' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`
                    flex-1 py-3 px-2 text-sm font-semibold transition
                    ${activeTab === tab.key
                      ? 'text-etmos-gold border-b-2 border-etmos-gold'
                      : 'text-gray-400 hover:text-etmos-gold'
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Master Mode Content */}
            <div className="p-4 flex-1 overflow-y-auto">
              {activeTab === 'funcoes' && renderMasterCardGrid(magicCardsData.funcoes)}
              {activeTab === 'objetos' && renderMasterCardGrid(magicCardsData.objetos)}
              {activeTab === 'caracteristicas' && renderMasterCardGrid(magicCardsData.caracteristicas)}
            </div>
          </>
        )}

        {((mode === 'character') || (mode === 'campaign' && cardSource === 'character') || (mode === 'master' && !isGM)) && (
          <>
            {/* Character/Campaign Mode Content */}
            <div className="p-4 flex-1 overflow-y-auto">
              <h3 className="text-lg font-bold text-etmos-gold mb-4">
                {mode === 'master' && !isGM ? 'Acesso Restrito' : 'Suas Cartas'}
              </h3>
              {mode === 'master' && !isGM ? (
                <div className="text-center text-gray-400 py-8">
                  Apenas o mestre da campanha pode acessar todas as cartas
                </div>
              ) : (
                renderSelectedCards()
              )}
            </div>
          </>
        )}
      </div>

      {/* Selected Cards Counter */}
      <div className="p-4 bg-etmos-purple border-t border-etmos-gold/30">
        <div className="text-center text-etmos-gold">
          <span className="font-semibold">{selectedCards.size}</span> cartas {mode === 'master' ? 'disponíveis' : 'selecionadas'}
        </div>
      </div>
    </div>
  );
} 