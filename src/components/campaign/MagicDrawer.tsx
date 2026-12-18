import { FiChevronDown, FiFilter, FiSearch, FiStar, FiX } from 'react-icons/fi';
import type { Character, MagicCard } from '../../types';
import { useIsMobile } from '../../hooks/useIsMobile';
import { PARTICLE_CATEGORIES, useParticleDeck } from '../../hooks/useParticleDeck';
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
  /** Boards the user may place the selected card on. */
  placementTargets?: { id: string; title: string }[];
  onPlace?: (boardId: string) => void;
};

const chipClass = (active: boolean) =>
  `inter inline-flex min-h-11 items-center rounded-full px-3 text-xs transition-colors lg:min-h-8 ${
    active ? 'bg-gold font-semibold text-deep-purple' : 'bg-[#1A1625] text-gray-300 hover:text-soft-white'
  }`;

/** Bottom drawer with the particle cards a user can place on the boards. */
export default function MagicDrawer({
  isOpen,
  onClose,
  userCharacters,
  campaignCharacters,
  isOwner,
  onCardSelect,
  selectedCard,
  placementTargets = [],
  onPlace,
}: MagicDrawerProps) {
  const isMobile = useIsMobile();
  const {
    filterType,
    setFilterType,
    searchTerm,
    setSearchTerm,
    isMasterView,
    setIsMasterView,
    selectedDeckId,
    setSelectedDeckId,
    particles: filteredParticles,
  } = useParticleDeck({ active: isOpen, isOwner, userCharacters, campaignCharacters });

  const handleDragStart = (e: React.DragEvent, card: MagicCard) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
  };

  return (
    <div
      inert={!isOpen}
      aria-label="Gaveta de partículas"
      role="region"
      className={`fixed bottom-0 left-0 right-0 z-[60] text-white
                  transform transition-transform duration-500 ease-in-out
                  ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
    >
      <div className="flex max-h-[50vh] flex-col overflow-hidden rounded-t-lg border-t-2 border-gold/50 bg-[#110E1B] pt-3 drawer-bottom-safe lg:max-h-none">
        {/* Drawer Header */}
        <div className="flex justify-between items-center mb-2 px-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h3 className="text-xl font-bold text-gold playfair-display">Partículas</h3>

            {/* Deck Selector */}
            <div className="relative">
              <select
                aria-label="Baralho"
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
                disabled={isMasterView}
                className="min-h-11 appearance-none bg-[#100C19] border border-white/10 rounded-full py-1.5 pl-4 pr-8 text-sm lg:min-h-0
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
                className={`flex min-h-11 items-center gap-2 px-3 text-xs rounded-full transition-colors lg:min-h-8
                           ${isMasterView ? 'bg-gold text-deep-purple font-semibold' : 'bg-white/10 hover:bg-white/20'}`}
              >
                <FiStar size={12} /> Visão do Mestre
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar partículas"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-[#1A1625] hover:text-gold"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Placement: once a card is picked, name the boards it can go to. */}
        {selectedCard ? (
          <div className="mx-4 mb-1 flex flex-wrap items-center gap-2 rounded-lg border border-gold/30 bg-[#1A1625] px-3 py-2">
            <p className="inter mr-1 text-sm text-soft-white">
              Colocar <span className="font-semibold text-gold">{selectedCard.name}</span> em:
            </p>
            {placementTargets.length > 0 ? (
              placementTargets.map((target) => (
                <button
                  key={target.id}
                  type="button"
                  onClick={() => onPlace?.(target.id)}
                  className="inter min-h-11 rounded-lg bg-gold px-3 text-sm font-semibold text-deep-purple transition-colors hover:bg-lilac lg:min-h-9"
                >
                  {target.title}
                </button>
              ))
            ) : (
              <p className="inter text-sm text-gray-300">nenhum tabuleiro seu nesta campanha.</p>
            )}
            <button
              type="button"
              onClick={() => onCardSelect?.(selectedCard)}
              className="inter ml-auto min-h-11 rounded-lg px-3 text-sm font-semibold text-gray-300 hover:text-soft-white lg:min-h-9"
            >
              Cancelar
            </button>
          </div>
        ) : null}

        {/* Card Hand */}
        <div className="space-y-2 flex-1 overflow-hidden flex flex-col">
          {!selectedCard ? (
            <p className="inter flex-shrink-0 px-4 text-sm text-gray-300">
              {isMobile
                ? 'Toque numa partícula para escolher onde colocá-la.'
                : 'Clique numa partícula para escolher onde colocá-la, ou arraste até um tabuleiro.'}
            </p>
          ) : null}
          <div
            className={`flex gap-4 overflow-x-auto px-4 py-3 items-center flex-1 ${isMobile ? 'min-h-[8rem]' : 'min-h-[14rem]'}`}
          >
            {filteredParticles.length > 0 ? (
              filteredParticles.map((card) => (
                <ParticleCard
                  key={card.id}
                  card={card}
                  onDragStart={!isMobile ? handleDragStart : undefined}
                  onTap={onCardSelect}
                  isSelected={selectedCard?.id === card.id}
                />
              ))
            ) : (
              <div className="flex items-center justify-center w-full">
                <p className="inter text-gray-300">Nenhuma partícula para exibir.</p>
              </div>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mt-2 flex flex-shrink-0 flex-wrap items-center justify-start gap-2 px-4">
          <FiFilter className="text-gray-400" aria-hidden />
          <button
            type="button"
            onClick={() => setFilterType(null)}
            aria-pressed={!filterType}
            className={chipClass(!filterType)}
          >
            Todas
          </button>
          {PARTICLE_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setFilterType(c.category)}
              aria-pressed={filterType === c.category}
              className={chipClass(filterType === c.category)}
            >
              {c.label}
            </button>
          ))}
          <div className="relative ml-auto">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar..."
              aria-label="Buscar partícula"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="min-h-11 bg-[#100C19] border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm w-36 lg:min-h-0
                         focus:outline-none focus:ring-2 focus:ring-gold/50"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
