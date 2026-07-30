/** Design-system tokens for Bestiary — Landing/Auth aligned */

export const bestiaryPageClass = 'inter min-h-[100dvh] bg-[#0D0B14] text-soft-white';

export const bestiaryCardClass =
  'rounded-xl border border-gold/20 bg-[#110E1B] p-5 shadow-xl transition-colors hover:border-gold/40';

export const bestiaryPanelClass =
  'rounded-xl border border-lilac/20 bg-[#110E1B] p-5 shadow-xl sm:p-6';

export const bestiaryNestedClass =
  'rounded-lg border border-lilac/15 bg-[#1A1625] p-4';

export const bestiaryLabelClass =
  'inter mb-2 block text-xs font-semibold uppercase tracking-wider text-lilac';

export const bestiaryTitleClass = 'playfair-display text-lg font-bold text-gold sm:text-xl';

export const bestiaryInputClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';

export const bestiaryTextareaClass =
  'inter w-full min-h-[5rem] rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold resize-y';

export const bestiarySelectClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-soft-white transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';

export const bestiaryPrimaryBtnClass =
  'inter inline-flex items-center justify-center gap-2 rounded-lg bg-lilac px-4 py-2.5 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500';

export const bestiarySecondaryBtnClass =
  'inter inline-flex items-center justify-center gap-2 rounded-lg border border-lilac/40 bg-[#1A1625] px-4 py-2.5 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold';

export const BESTIARY_TAGS = [
  'Boss',
  'Minion',
  'Folclore',
  'Terror',
  'Fantasia',
  'Hostil',
  'Amigável',
  'Mágico',
  'Animal',
  'Humanoide',
  'Etéreo',
  'Ancestral',
] as const;

export const BESTIARY_SORT_OPTIONS = [
  'Recentes',
  'Mais Votados',
  'Nome A-Z',
  'Favoritados',
  'Meus',
] as const;

export type BestiaryLocationState = {
  listSearch?: string;
};

export function getBestiaryListPath(state: unknown): string {
  const listSearch = (state as BestiaryLocationState | null)?.listSearch ?? '';
  return `/bestiary${listSearch.startsWith('?') || listSearch === '' ? listSearch : `?${listSearch}`}`;
}
