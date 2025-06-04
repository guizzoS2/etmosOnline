import { useState } from 'react';
import { FiStar, FiMessageCircle, FiSettings } from 'react-icons/fi';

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
  isMasterView?: boolean;
  onMasterViewToggle?: (enabled: boolean) => void;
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
  campaignId,
  isMasterView = false,
  onMasterViewToggle
}: MagicCardsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'funcoes' | 'objetos' | 'caracteristicas' | 'complementos'>('funcoes');
  const [draggedCard, setDraggedCard] = useState<any>(null);

  // Get all cards combined
  const getAllCards = () => {
    return [...magicCardsData.funcoes, ...magicCardsData.objetos, ...magicCardsData.caracteristicas, ...magicCardsData.complementos];
  };

  // Get character level for filtering Complemento cards
  const getCharacterLevel = () => {
    if (mode === 'character' || mode === 'campaign') {
      const character = characters.find(char => char.id === selectedCharacter);
      return character?.nivel || 1;
    }
    return 1;
  };

  // Filter Complemento cards based on character level (for non-GM modes)
  const getAvailableComplementoCards = () => {
    if (isGM || mode === 'master') {
      // GM sees all Complemento cards
      return magicCardsData.complementos;
    }
    
    // Characters only see cards unlocked by their level
    const characterLevel = getCharacterLevel();
    return magicCardsData.complementos.filter(card => card.requiredLevel <= characterLevel);
  };

  // Get selected cards as objects with full data
  const getSelectedCardsAsObjects = () => {
    const allCards = getAllCards();
    let cardsToShow = Array.from(selectedCards).map(id => allCards.find(card => card.id === id)).filter((card): card is NonNullable<typeof card> => card !== undefined);
    
    // For character mode, also include unlocked Complemento cards even if not explicitly selected
    if (mode === 'character') {
      const characterLevel = getCharacterLevel();
      const unlockedComplementos = getAvailableComplementoCards();
      
      // Add unlocked Complemento cards that aren't already in the list
      unlockedComplementos.forEach(complemento => {
        if (!cardsToShow.find(card => card.id === complemento.id)) {
          cardsToShow.push(complemento);
        }
      });
    }
    
    return cardsToShow;
  };

  // Render card grid for master mode (with selection interface)
  const renderMasterCardGrid = (cards: any[]) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {cards.map((card) => (
        <div
          key={card.id}
          draggable
          onDragStart={(e) => {
            setDraggedCard(card);
            e.dataTransfer.setData('text/plain', JSON.stringify(card));
          }}
          onDragEnd={() => setDraggedCard(null)}
          className="magic-card cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
        >
          <div className="magic-card-category">{card.category || 'Magia'}</div>
          <div className="magic-card-word font-cinzel">{card.abbr}</div>
          <div className="magic-card-meaning">{card.name}</div>
        </div>
      ))}
    </div>
  );

  // Render selected cards for character/campaign mode (draggable)
  const renderSelectedCards = () => {
    const selectedCardObjects = getSelectedCardsAsObjects();
    
    if (selectedCardObjects.length === 0) {
      return (
        <div className="text-center py-8 text-gray-400">
          <p>Nenhuma carta selecionada</p>
        </div>
      );
    }

    // Organize cards by category
    const cardsByCategory = {
      'Função': selectedCardObjects.filter(card => card.category === 'Função'),
      'Objeto': selectedCardObjects.filter(card => card.category === 'Objeto'), 
      'Característica': selectedCardObjects.filter(card => card.category === 'Característica'),
      'Complemento': selectedCardObjects.filter(card => card.category === 'Complemento')
    };

    const categoryData = [
      { key: 'Função', label: '🧩 Funções', shortLabel: 'Funções' },
      { key: 'Objeto', label: '🧱 Objetos', shortLabel: 'Objetos' },
      { key: 'Característica', label: '🧠 Caract.', shortLabel: 'Características' },
      { key: 'Complemento', label: '⭐ Compl.', shortLabel: 'Complementos' }
    ];

    return (
      <div className="space-y-6">
        {categoryData.map(({ key, label, shortLabel }) => {
          const cards = cardsByCategory[key as keyof typeof cardsByCategory];
          if (cards.length === 0) return null;
          
          return (
            <div key={key}>
              <h4 className="text-base font-bold text-etmos-gold mb-3 flex items-center gap-2 font-cinzel">
                <span className="truncate">{label}</span>
                <span className="text-xs text-gray-400 font-normal flex-shrink-0">({cards.length})</span>
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={(e) => {
                      setDraggedCard(card);
                      e.dataTransfer.setData('text/plain', JSON.stringify(card));
                    }}
                    onDragEnd={() => setDraggedCard(null)}
                    className="magic-card cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
                  >
                    <div className="magic-card-category">{card.category}</div>
                    <div className="magic-card-word font-cinzel">{card.abbr}</div>
                    <div className="magic-card-meaning">{card.name}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-etmos-dark/90 backdrop-blur-md shadow-2xl border-l border-etmos-gold/30">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-etmos-gold/20">
        <div className="flex items-center gap-3">
          <FiStar className="text-etmos-gold" size={20} />
          <h3 className="text-lg font-bold text-etmos-gold font-cinzel">Cartas de Magia</h3>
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
          <div className="flex gap-2 mb-3">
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
          
          {/* Master View Toggle - Only for GM when viewing character cards */}
          {isGM && cardSource === 'character' && onMasterViewToggle && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onMasterViewToggle(!isMasterView)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition flex-1 ${
                  isMasterView
                    ? 'bg-etmos-purple text-etmos-gold border border-etmos-gold'
                    : 'bg-etmos-dark text-gray-300 border border-gray-600 hover:border-gray-400'
                }`}
              >
                {isMasterView ? 'Ver como Mestre' : 'Ver como Jogador'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {((mode === 'master' && isGM) || (cardSource === 'gm' && isGM) || (cardSource === 'character' && isGM && isMasterView)) && (
          <>
            {/* Tabs for Master Mode */}
            <div className="flex border-b border-etmos-gold/30">
              {[
                { key: 'funcoes', label: 'Funções' },
                { key: 'objetos', label: 'Objetos' },
                { key: 'caracteristicas', label: 'Características' },
                { key: 'complementos', label: 'Complementos' }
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
              {activeTab === 'complementos' && (
                <div>
                  <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">⭐ Complementos</h3>
                  {isGM ? (
                    <div className="mb-4 p-3 bg-indigo-900/40 rounded-lg border border-indigo-400/30">
                      <p className="text-sm text-gray-200 text-center">
                        🎓 <span className="font-bold text-etmos-gold">Como GM, você tem acesso a todos os Complementos!</span>
                      </p>
                    </div>
                  ) : (
                    <div className="mb-4 p-3 bg-indigo-900/40 rounded-lg border border-indigo-400/30">
                      <p className="text-sm text-gray-200 text-center">
                        🎓 <span className="font-bold text-etmos-gold">Complementos desbloqueados baseados no nível do personagem selecionado</span>
                      </p>
                    </div>
                  )}
                  {renderMasterCardGrid(getAvailableComplementoCards())}
                </div>
              )}
            </div>
          </>
        )}

        {((mode === 'character') || (mode === 'campaign' && cardSource === 'character' && !isMasterView) || (mode === 'master' && !isGM)) && (
          <>
            {/* Character/Campaign Mode Content */}
            <div className="p-4 flex-1 overflow-y-auto">
              <h3 className="text-lg font-bold text-etmos-gold mb-4 font-cinzel">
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