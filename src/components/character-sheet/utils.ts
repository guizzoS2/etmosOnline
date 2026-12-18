import type { Character } from '../../types';
import { magicCardsData } from '../../lib/magicCardsData';

export function calculateMaxFerimentos(corpoValue: number, modifier: number = 0) {
  return 4 + Math.floor(corpoValue / 2) + modifier;
}

export function calculateMaxEstresse(almaValue: number, modifier: number = 0) {
  return 4 + almaValue + modifier;
}

/**
 * Stress and wound maxima as the rules define them, from Alma, Corpo and the
 * sheet's modifiers. Every screen reads this, never the stored `max`, which
 * only catches up when the sheet itself saves.
 */
export function resourceMaxima(
  character: Pick<Character, 'atributos' | 'fadiga' | 'ferimentos'>
): { estresse: number; ferimentos: number } {
  return {
    estresse: calculateMaxEstresse(character.atributos.alma, character.fadiga.modifier || 0),
    ferimentos: calculateMaxFerimentos(character.atributos.corpo, character.ferimentos.modifier || 0),
  };
}

// At the limit is still fine by the rules, but one more step changes things: say so.
export function getFerimentosCondition(current: number, max: number) {
  if (current < max) return { text: 'Saudável', color: 'text-gray-300' };
  if (current === max) return { text: 'No limite', color: 'text-yellow-300' };
  const over = current - max;
  if (over <= 4) return { text: 'Inconsciente', color: 'text-red-400' };
  return { text: 'Morto', color: 'text-red-600' };
}

export function getEstresseCondition(current: number, max: number) {
  if (current < max) return { text: 'Saudável', color: 'text-gray-300' };
  if (current === max) return { text: 'No limite', color: 'text-yellow-300' };
  const over = current - max;
  if (over <= 5) return { text: 'Cansado', color: 'text-yellow-400' };
  if (over <= 8) return { text: 'Exausto', color: 'text-orange-400' };
  return { text: 'Esgotado', color: 'text-red-400' };
}

export function getTimeAgo(date: Date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `há ${diff} segundo${diff !== 1 ? 's' : ''}`;
  if (diff < 3600) return `há ${Math.floor(diff / 60)} minuto${diff < 120 ? '' : 's'}`;
  return `há ${Math.floor(diff / 3600)} hora${diff < 7200 ? '' : 's'}`;
}

export const ANO_ESCOLAR_OPTIONS = [
  '1',
  '2',
  '3',
  'Graduação 1',
  'Graduação 2',
  'Graduado',
] as const;

export type SheetTabId = 'overview' | 'skills' | 'inventory' | 'magic' | 'biography';

export const SHEET_TABS: { id: SheetTabId; label: string }[] = [
  { id: 'overview', label: 'Visão Geral' },
  { id: 'skills', label: 'Perícias' },
  { id: 'inventory', label: 'Inventário' },
  { id: 'magic', label: 'Magias' },
  { id: 'biography', label: 'Biografia' },
];

/**
 * Where a roll went: the campaign chat, only to the GM, nowhere (the
 * character is not in a campaign), or the chat could not be reached.
 */
export type RollDelivery = 'public' | 'gm' | 'local' | 'failed';

export type DiceResult = {
  id: number;
  delivery: RollDelivery;
  attribute: string;
  dice1: number;
  dice2: number;
  attributeValue: number;
  total: number;
  timestamp: Date;
};

// ---------------------------------------------------------------------------
// Sheet rules. Each returns the same object when nothing changes, so it is
// safe to apply inside a state setter on every update.

type SheetStats = Pick<Character, 'atributos' | 'ferimentos' | 'fadiga'>;

/** Recomputes the wound and stress maxima from Corpo, Alma and their modifiers. */
export function withDerivedMaxima<T extends SheetStats>(character: T): T {
  const { ferimentos: maxFerimentos, estresse: maxEstresse } = resourceMaxima(character);
  if (character.ferimentos.max === maxFerimentos && character.fadiga.max === maxEstresse) {
    return character;
  }
  return {
    ...character,
    ferimentos: { ...character.ferimentos, max: maxFerimentos },
    fadiga: { ...character.fadiga, max: maxEstresse },
  };
}

/**
 * Selects every complement the level unlocks and drops the ones above it.
 * Other particle cards are left as they are.
 */
export function withComplementsForLevel<T extends Pick<Character, 'nivel' | 'selectedCards'>>(
  character: T
): T {
  const level = character.nivel;
  const unlocked = magicCardsData.complementos
    .filter((card) => !card.requiredLevel || card.requiredLevel <= level)
    .map((card) => card.id);
  const missing = unlocked.filter((id) => !character.selectedCards.includes(id));
  const locked = character.selectedCards.filter((id) => {
    const card = magicCardsData.complementos.find((c) => c.id === id);
    return card?.requiredLevel !== undefined && card.requiredLevel > level;
  });
  if (missing.length === 0 && locked.length === 0) return character;
  return {
    ...character,
    selectedCards: [...character.selectedCards, ...missing].filter((id) => !locked.includes(id)),
  };
}

export type ResourceKind = 'estresse' | 'ferimentos';

/** Character field that stores a resource: stress lives in `fadiga`. */
export const resourceField = (kind: ResourceKind) =>
  kind === 'estresse' ? ('fadiga' as const) : ('ferimentos' as const);

type LevelledCard = { id: string; name: string; requiredLevel?: number };

/** Complements that come in (raising) or go out (lowering) when the level moves from `from` to `to`. */
export function complementsBetween(from: number, to: number): LevelledCard[] {
  const [low, high] = from < to ? [from, to] : [to, from];
  return (magicCardsData.complementos as LevelledCard[]).filter(
    (c) => c.requiredLevel !== undefined && c.requiredLevel > low && c.requiredLevel <= high
  );
}

/** "Adição", "Variação e Negação", "Variação, Negação e Derivação". */
export const listNames = (cards: { name: string }[]) =>
  cards.length <= 1
    ? (cards[0]?.name ?? '')
    : `${cards
        .slice(0, -1)
        .map((c) => c.name)
        .join(', ')} e ${cards[cards.length - 1].name}`;

/** The next level that unlocks complements, and which ones; null at the top. */
export function nextComplementUnlock(
  level: number
): { level: number; cards: LevelledCard[] } | null {
  const ahead = (magicCardsData.complementos as LevelledCard[]).filter(
    (c) => c.requiredLevel !== undefined && c.requiredLevel > level
  );
  if (ahead.length === 0) return null;
  const next = Math.min(...ahead.map((c) => c.requiredLevel!));
  return { level: next, cards: ahead.filter((c) => c.requiredLevel === next) };
}
