import { useEffect, useId, useRef, useState } from 'react';
import { trapTab } from '../../lib/focusTrap';
import { FiChevronLeft, FiFilter, FiSearch, FiX } from 'react-icons/fi';
import type { Character, MagicCard } from '../../types';
import { preloadParticleImages } from '../../lib/imageUtils';
import {
  ALL_MINE,
  ALL_PARTICLES,
  PARTICLE_CATEGORIES,
  useParticleDeck,
} from '../../hooks/useParticleDeck';

const imageFor = preloadParticleImages();

type ParticlePickerProps = {
  onClose: () => void;
  isOwner: boolean;
  userCharacters: Character[];
  campaignCharacters: Character[];
  /** Boards the user may place a card on. */
  placementTargets: { id: string; title: string }[];
  onPlace: (boardId: string, card: MagicCard) => void;
  /**
   * `screen`: the phone's full-screen dialog. `panel`: the desktop side panel,
   * next to the boards, whose cards can also be dragged onto a board.
   */
  variant?: 'screen' | 'panel';
  /** Controlled pick, so a board can take the card on click (panel). */
  picked?: MagicCard | null;
  onPickedChange?: (card: MagicCard | null) => void;
};

const chip = (active: boolean) =>
  `inter inline-flex min-h-11 items-center rounded-full px-3 text-sm transition-colors ${
    active ? 'bg-gold font-semibold text-deep-purple' : 'bg-[#1A1625] text-gray-300 hover:text-soft-white'
  }`;

/** Choose a particle, then the board it goes on: full screen on the phone, a side panel on desktop. */
export default function ParticlePicker({
  onClose,
  isOwner,
  userCharacters,
  campaignCharacters,
  placementTargets,
  onPlace,
  variant = 'screen',
  picked: pickedProp,
  onPickedChange,
}: ParticlePickerProps) {
  const deck = useParticleDeck({ active: true, isOwner, userCharacters, campaignCharacters });
  const [showFilters, setShowFilters] = useState(false);
  const [ownPick, setOwnPick] = useState<MagicCard | null>(null);
  const picked = pickedProp !== undefined ? pickedProp : ownPick;
  const setPicked = onPickedChange ?? setOwnPick;
  const isPanel = variant === 'panel';
  /** Phone only: the single seat a card can go to, if there is just one. */
  const soleTarget = !isPanel && placementTargets.length === 1 ? placementTargets[0] : null;
  const ids = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const isPanelRef = useRef(isPanel);

  // Esc closes the picker; focus returns to whatever opened it.
  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    rootRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // The panel shares the page, so it only takes Esc while it holds focus.
      const ours = !isPanelRef.current || rootRef.current?.contains(document.activeElement);
      if (e.key === 'Escape' && ours) closeRef.current();
      // Full screen, it is modal: Tab stays inside.
      if (!isPanelRef.current) trapTab(e, rootRef.current);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnTo?.focus();
    };
  }, []);

  const activeFilter = PARTICLE_CATEGORIES.find((c) => c.category === deck.filterType);

  const handleDragStart = (e: React.DragEvent, card: MagicCard) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div
      ref={rootRef}
      {...(isPanel
        ? { role: 'region', 'aria-labelledby': `${ids}-title` }
        : { role: 'dialog', 'aria-modal': true, 'aria-label': 'Colocar partícula' })}
      tabIndex={-1}
      className={
        isPanel
          ? 'flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-gold/30 bg-[#110E1B] focus:outline-none'
          : 'fixed inset-0 z-[70] flex flex-col bg-[#0D0B14] pt-[env(safe-area-inset-top)] focus:outline-none'
      }
    >
      <div className={`flex items-center gap-2 border-b border-lilac/20 py-1 ${isPanel ? 'pl-4 pr-1' : 'px-2'}`}>
        {isPanel ? null : (
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar para a mesa"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-soft-white hover:text-gold"
          >
            <FiChevronLeft size={22} />
          </button>
        )}
        <h2
          id={`${ids}-title`}
          className="playfair-display min-w-0 flex-1 truncate text-lg font-bold text-gold"
        >
          {isPanel ? 'Partículas' : 'Colocar partícula'}
        </h2>
        {isPanel ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar partículas"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-[#1A1625] hover:text-gold"
          >
            <FiX size={20} />
          </button>
        ) : null}
      </div>

      <div className="space-y-2 px-3 pt-3">
        <div className="flex gap-2">
          <label htmlFor={`${ids}-deck`} className="sr-only">
            Mostrar partículas de
          </label>
          <select
            id={`${ids}-deck`}
            value={deck.selectedDeckId}
            onChange={(e) => deck.setSelectedDeckId(e.target.value)}
            className="inter min-h-11 min-w-0 flex-1 rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 text-sm text-soft-white"
          >
            {isOwner ? (
              <>
                <option value={ALL_PARTICLES}>Todas as partículas</option>
                {campaignCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    Baralho de {c.nome}
                  </option>
                ))}
              </>
            ) : (
              <>
                <option value={ALL_MINE}>Todas as minhas</option>
                {userCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </>
            )}
          </select>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`inter inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold ${
              activeFilter ? 'border-gold/60 text-gold' : 'border-lilac/30 text-soft-white'
            }`}
          >
            <FiFilter size={15} aria-hidden />
            {activeFilter ? activeFilter.label : 'Filtrar'}
          </button>
        </div>

        {showFilters ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Categoria">
            <button
              type="button"
              onClick={() => deck.setFilterType(null)}
              aria-pressed={!deck.filterType}
              className={chip(!deck.filterType)}
            >
              Todas
            </button>
            {PARTICLE_CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => deck.setFilterType(c.category)}
                aria-pressed={deck.filterType === c.category}
                className={chip(deck.filterType === c.category)}
              >
                {c.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="relative">
          <FiSearch
            size={16}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <label htmlFor={`${ids}-search`} className="sr-only">
            Buscar partícula
          </label>
          <input
            id={`${ids}-search`}
            type="search"
            value={deck.searchTerm}
            onChange={(e) => deck.setSearchTerm(e.target.value)}
            placeholder="Buscar por nome ou sigla"
            className="inter min-h-11 w-full rounded-lg border border-lilac/30 bg-[#0D0B14] pl-9 pr-10 text-soft-white placeholder-gray-400 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold [&::-webkit-search-cancel-button]:appearance-none"
          />
          {deck.searchTerm ? (
            <button
              type="button"
              onClick={() => deck.setSearchTerm('')}
              aria-label="Limpar busca"
              className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-gray-400"
            >
              <FiX size={16} />
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {deck.particles.length > 0 ? (
          <ul className={`grid gap-2 ${isPanel ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5'}`}>
            {deck.particles.map((card) => {
              const on = picked?.id === card.id;
              return (
                <li key={card.id}>
                  <button
                    type="button"
                    onClick={() => {
                      // One seat to put it on: the tap places it (Desfazer is right there).
                      if (soleTarget) onPlace(soleTarget.id, card);
                      else setPicked(on ? null : card);
                    }}
                    draggable={isPanel}
                    onDragStart={isPanel ? (e) => handleDragStart(e, card) : undefined}
                    aria-pressed={on}
                    aria-label={`${card.name} (${card.abbr}), ${card.category}`}
                    className={`block w-full rounded-lg transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac ${
                      on ? 'ring-4 ring-gold' : ''
                    }`}
                  >
                    <img
                      src={imageFor[card.id]}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-[601/874] w-full rounded-lg bg-[#1A1625] object-cover"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="inter px-2 py-10 text-center text-sm text-gray-300">
            {deck.searchTerm || deck.filterType
              ? 'Nenhuma partícula com esse filtro.'
              : 'Este baralho ainda não tem partículas. Escolha-as na aba Magias da ficha.'}
          </p>
        )}
      </div>

      <div
        className={`border-t border-lilac/20 bg-[#110E1B] px-3 pt-3 ${
          isPanel ? 'pb-3' : 'pb-[calc(env(safe-area-inset-bottom)+0.75rem)]'
        }`}
      >
        {picked ? (
          <>
            <p className="inter mb-2 text-sm text-soft-white">
              Colocar <span className="font-semibold text-gold">{picked.name}</span> em:
            </p>
            {placementTargets.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {placementTargets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onPlace(t.id, picked)}
                    className="inter min-h-11 rounded-lg bg-gold px-4 text-sm font-semibold text-deep-purple active:bg-gold/80"
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            ) : (
              <p className="inter text-sm text-gray-300">
                Você ainda não tem lugar nesta mesa. Adicione um personagem pela cadeira vazia no fim da Mesa.
              </p>
            )}
          </>
        ) : (
          <p className="inter py-2.5 text-center text-sm text-gray-300">
            {isPanel
              ? 'Clique numa partícula e escolha onde colocá-la, ou arraste-a até um assento seu.'
              : soleTarget
                ? `Toque numa partícula para colocá-la diante de ${soleTarget.title}.`
                : 'Toque numa partícula para escolher onde colocá-la.'}
          </p>
        )}
      </div>
    </div>
  );
}
