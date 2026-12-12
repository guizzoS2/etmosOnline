/** Design-system tokens — Campanhas (Landing/Auth) */

export const campaignPageClass = 'inter min-h-[100dvh] bg-[#0D0B14] text-soft-white';

export const campaignCardClass =
  'rounded-xl border border-gold/20 bg-[#110E1B] p-5 shadow-xl transition-colors hover:border-gold/40';

export const campaignPanelClass =
  'rounded-xl border border-lilac/20 bg-[#110E1B] p-5 shadow-xl sm:p-6';

export const campaignNestedClass = 'rounded-lg border border-lilac/15 bg-[#1A1625] p-4';

export const campaignLabelClass =
  'inter mb-2 block text-xs font-semibold uppercase tracking-wider text-lilac';

export const campaignTitleClass = 'playfair-display text-lg font-bold text-gold sm:text-xl';

export const campaignInputClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:cursor-not-allowed disabled:opacity-50';

export const campaignTextareaClass =
  'inter w-full min-h-[5rem] rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold resize-y disabled:cursor-not-allowed disabled:opacity-50';

export const campaignSelectClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-soft-white transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';

export const campaignPrimaryBtnClass =
  'inter inline-flex items-center justify-center gap-2 rounded-lg bg-lilac px-4 py-2.5 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500';

export const campaignSecondaryBtnClass =
  'inter inline-flex items-center justify-center gap-2 rounded-lg border border-lilac/40 bg-[#1A1625] px-4 py-2.5 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold disabled:opacity-50';

export const campaignTabActiveClass =
  'inter shrink-0 rounded-lg border border-gold/30 bg-[#1A1625] px-3 py-2 text-sm font-semibold text-gold';

export const campaignTabIdleClass =
  'inter shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-gray-300 transition-colors hover:bg-[#1A1625]/60 hover:text-soft-white';

export const STATUS_LABEL: Record<string, string> = {
  active: 'Ativa',
  planning: 'Planejando',
  completed: 'Concluída',
  paused: 'Pausada',
};

export const STATUS_BADGE_CLASS: Record<string, string> = {
  active: 'border-gold/40 bg-[#1A1625] text-gold',
  planning: 'border-lilac/40 bg-[#1A1625] text-lilac',
  completed: 'border-white/15 bg-[#0D0B14] text-gray-300',
  paused: 'border-white/15 bg-[#0D0B14] text-gray-400',
};

export type CampaignManageTab = 'overview' | 'players' | 'creatures' | 'requests' | 'settings';

export const MANAGE_TABS: { id: CampaignManageTab; label: string }[] = [
  { id: 'overview', label: 'Visão Geral' },
  { id: 'players', label: 'Jogadores' },
  { id: 'creatures', label: 'Criaturas' },
  { id: 'requests', label: 'Solicitações' },
  { id: 'settings', label: 'Configurações' },
];

/** Clickable card for a character, NPC or creature on the management screen. */
export const entityCardClass =
  'group relative cursor-pointer rounded-lg border border-lilac/15 bg-[#1A1625] p-3 transition-colors hover:border-gold/30 lg:p-4';
