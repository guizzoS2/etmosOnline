import { useEffect, useMemo, useState } from 'react';
import { FiChevronDown, FiFilter, FiSearch, FiStar } from 'react-icons/fi';
import type { Character, MagicCard } from '../../types';
import { magicCardsData } from '../../lib/magicCardsData';
import { useIsMobile } from '../../hooks/useIsMobile';
import ParticleCard from './ParticleCard';

type MagicDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Characters belonging to the signed-in user */
  userCharacters: Character[];
  /** All characters in the campaign */
  campaignCharacters: Character[];
  /** Whether the signed-in user is the GM */
  isOwner: boolean;
  onCardSelect?: (card: MagicCard) => void;
  selectedCard?: MagicCard | null;
};

/** Bottom drawer with the particle cards a user can place on the boards. */
export default function MagicDrawer({
  isOpen,
  onClose,
  userCharacters,
  campaignCharacters,
  isOwner,
  onCardSelect,
  selectedCard,
}: MagicDrawerProps) {
  // Filter States
  const [filterType, setFilterType] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const isMobile = useIsMobile();

  // View States
  const [isMasterView, setIsMasterView] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState<string>('all-mine');

  const handleDragStart = (e: React.DragEvent, card: MagicCard) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
  };

  const categoryNameMapping: { [key: string]: string } = {
    funcoes: 'Função',
    objetos: 'Objeto',
    caracteristicas: 'Característica',
    complementos: 'Complemento',
  };

  // Determine which cards to show based on view mode and selected deck
  const particleSource = useMemo(() => {
    const allCards = Object.values(magicCardsData).flat();

    if (isOwner && isMasterView) {
      return allCards; // GM Master View: All cards
    }

    let targetCharacter;
    if (isOwner) {
      // GM is viewing a specific character's deck
      targetCharacter = campaignCharacters.find((c) => c.id === selectedDeckId);
    } else {
      // Player is viewing their own decks
      if (selectedDeckId === 'all-mine') {
        const allUserCardIds = new Set(userCharacters.flatMap((c) => c.selectedCards));
        return allCards.filter((card) => allUserCardIds.has(card.id));
      }
      targetCharacter = userCharacters.find((c) => c.id === selectedDeckId);
    }

    if (targetCharacter) {
      const charCardIds = new Set(targetCharacter.selectedCards);
      return allCards.filter((card) => charCardIds.has(card.id));
    }

    return []; // Default to empty if no selection matches
  }, [isOwner, isMasterView, selectedDeckId, userCharacters, campaignCharacters]);

  const filteredParticles = useMemo(() => {
    return particleSource.filter((card) => {
      const typeMatch = filterType ? card.category === filterType : true;
      const searchMatch = searchTerm
        ? card.name.toLowerCase().includes(searchTerm.toLowerCase())
        : true;
      return typeMatch && searchMatch;
    });
  }, [particleSource, filterType, searchTerm]);

  const categories = Object.keys(magicCardsData);

  // When the drawer opens or owner status changes, reset view
  useEffect(() => {
    if (isOpen) {
      if (isOwner) {
        // Only set if the selected ID is not a valid character ID or is different from the first one
        if (!campaignCharacters.find((c) => c.id === selectedDeckId)) {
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
      <div className="flex max-h-[50vh] flex-col overflow-hidden rounded-t-lg border-t-2 border-gold/50 bg-[#110E1B] pt-3 drawer-bottom-safe lg:max-h-none">
        {/* Drawer Header */}
        <div className="flex justify-between items-center mb-2 px-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h3 className="text-xl font-bold text-gold playfair-display">Partículas</h3>

            {/* Mobile instruction */}
            {isMobile && selectedCard && (
              <div className="text-sm text-blue-300 bg-blue-900/30 px-3 py-1 rounded-full">
                Toque no tabuleiro para colocar
              </div>
            )}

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
                  campaignCharacters.map((char) => (
                    <option key={char.id} value={char.id}>
                      {char.nome}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="all-mine">Todas as minhas</option>
                    {userCharacters.map((char) => (
                      <option key={char.id} value={char.id}>
                        {char.nome}
                      </option>
                    ))}
                  </>
                )}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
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
          <button onClick={onClose} className="p-2 text-3xl hover:text-gold">
            &times;
          </button>
        </div>

        {/* Card Hand */}
        <div className="space-y-2 flex-1 overflow-hidden flex flex-col">
          {isMobile && (
            <div className="text-center text-sm text-gray-400 px-4 flex-shrink-0">
              Toque nas partículas para selecioná-las
            </div>
          )}
          <div
            className={`flex gap-4 overflow-x-auto p-4 items-center flex-1 ${isMobile ? 'min-h-[8rem]' : 'min-h-[14rem]'}`}
          >
            {filteredParticles.length > 0 ? (
              filteredParticles.map((card) => (
                <ParticleCard
                  key={card.id}
                  card={card}
                  onDragStart={!isMobile ? handleDragStart : undefined}
                  onTap={isMobile ? onCardSelect : undefined}
                  isSelected={selectedCard?.id === card.id}
                />
              ))
            ) : (
              <div className="flex items-center justify-center w-full">
                <p className="text-gray-400">Nenhuma partícula para exibir.</p>
              </div>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex justify-start items-center gap-2 mt-2 px-4 flex-shrink-0">
          <FiFilter className="text-gray-400" />
          <button
            onClick={() => setFilterType(null)}
            className={`px-3 py-1 text-xs rounded-full transition-colors ${!filterType ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
          >
            Todas
          </button>
          {categories.map((category) => (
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
}
