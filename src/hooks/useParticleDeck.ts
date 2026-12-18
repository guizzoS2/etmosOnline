import { useEffect, useMemo, useState } from 'react';
import type { Character } from '../types';
import { magicCardsData } from '../lib/magicCardsData';

export const PARTICLE_CATEGORIES = [
  { key: 'funcoes', label: 'Funções', category: 'Função' },
  { key: 'objetos', label: 'Objetos', category: 'Objeto' },
  { key: 'caracteristicas', label: 'Características', category: 'Característica' },
  { key: 'complementos', label: 'Complementos', category: 'Complemento' },
] as const;

/** Deck value for "every particle there is" (GM) and "all of my characters'" (player). */
export const ALL_PARTICLES = 'all';
export const ALL_MINE = 'all-mine';

/**
 * Which particles the user can place: a player sees their characters' decks,
 * the GM every particle (the default) or one character's deck. Shared by the
 * desktop panel and the phone picker.
 */
export function useParticleDeck({
  active,
  isOwner,
  userCharacters,
  campaignCharacters,
}: {
  /** Reset the view each time the drawer or picker opens. */
  active: boolean;
  isOwner: boolean;
  userCharacters: Character[];
  campaignCharacters: Character[];
}) {
  const [filterType, setFilterType] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const defaultDeck = isOwner ? ALL_PARTICLES : ALL_MINE;
  const [selectedDeckId, setSelectedDeckId] = useState<string>(defaultDeck);

  const particleSource = useMemo(() => {
    const allCards = Object.values(magicCardsData).flat();
    if (isOwner && selectedDeckId === ALL_PARTICLES) return allCards;

    if (!isOwner && selectedDeckId === ALL_MINE) {
      const ids = new Set(userCharacters.flatMap((c) => c.selectedCards));
      return allCards.filter((card) => ids.has(card.id));
    }
    const owner = (isOwner ? campaignCharacters : userCharacters).find((c) => c.id === selectedDeckId);
    if (!owner) return [];
    const ids = new Set(owner.selectedCards);
    return allCards.filter((card) => ids.has(card.id));
  }, [isOwner, selectedDeckId, userCharacters, campaignCharacters]);

  const particles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return particleSource.filter(
      (card) =>
        (!filterType || card.category === filterType) &&
        (!term || card.name.toLowerCase().includes(term) || card.abbr.toLowerCase().includes(term))
    );
  }, [particleSource, filterType, searchTerm]);

  // Each opening starts from the whole collection; later changes are the user's.
  useEffect(() => {
    if (active) setSelectedDeckId(defaultDeck);
  }, [active, defaultDeck]);

  return {
    filterType,
    setFilterType,
    searchTerm,
    setSearchTerm,
    selectedDeckId,
    setSelectedDeckId,
    particles,
  };
}
