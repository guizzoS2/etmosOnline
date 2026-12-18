import { useEffect, useMemo, useState } from 'react';
import type { Character } from '../types';
import { magicCardsData } from '../lib/magicCardsData';

export const PARTICLE_CATEGORIES = [
  { key: 'funcoes', label: 'Funções', category: 'Função' },
  { key: 'objetos', label: 'Objetos', category: 'Objeto' },
  { key: 'caracteristicas', label: 'Características', category: 'Característica' },
  { key: 'complementos', label: 'Complementos', category: 'Complemento' },
] as const;

/**
 * Which particles the user can place: a player sees their characters' decks,
 * the GM a player's deck or every particle ("Visão do Mestre"). Shared by the
 * desktop drawer and the phone picker.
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
  const [isMasterView, setIsMasterView] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState<string>('all-mine');

  const particleSource = useMemo(() => {
    const allCards = Object.values(magicCardsData).flat();
    if (isOwner && isMasterView) return allCards;

    if (!isOwner && selectedDeckId === 'all-mine') {
      const ids = new Set(userCharacters.flatMap((c) => c.selectedCards));
      return allCards.filter((card) => ids.has(card.id));
    }
    const owner = (isOwner ? campaignCharacters : userCharacters).find((c) => c.id === selectedDeckId);
    if (!owner) return [];
    const ids = new Set(owner.selectedCards);
    return allCards.filter((card) => ids.has(card.id));
  }, [isOwner, isMasterView, selectedDeckId, userCharacters, campaignCharacters]);

  const particles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return particleSource.filter(
      (card) =>
        (!filterType || card.category === filterType) &&
        (!term || card.name.toLowerCase().includes(term) || card.abbr.toLowerCase().includes(term))
    );
  }, [particleSource, filterType, searchTerm]);

  useEffect(() => {
    if (!active) return;
    if (isOwner) {
      if (!campaignCharacters.find((c) => c.id === selectedDeckId)) {
        setSelectedDeckId(campaignCharacters[0]?.id || '');
      }
    } else {
      setSelectedDeckId('all-mine');
    }
    setIsMasterView(false);
    // Only on opening: later deck changes are the user's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return {
    filterType,
    setFilterType,
    searchTerm,
    setSearchTerm,
    isMasterView,
    setIsMasterView,
    selectedDeckId,
    setSelectedDeckId,
    particles,
  };
}
