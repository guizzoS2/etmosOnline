export function calculateMaxFerimentos(corpoValue: number, modifier: number = 0) {
  return 4 + Math.floor(corpoValue / 2) + modifier;
}

export function calculateMaxEstresse(almaValue: number, modifier: number = 0) {
  return 4 + almaValue + modifier;
}

export function getFerimentosCondition(current: number, max: number) {
  if (current <= max) return { text: 'Saudável', color: 'text-green-400' };
  const over = current - max;
  if (over <= 4) return { text: 'Inconsciente', color: 'text-red-400' };
  return { text: 'Morto', color: 'text-red-600' };
}

export function getEstresseCondition(current: number, max: number) {
  if (current <= max) return { text: 'Saudável', color: 'text-green-400' };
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

export type SheetTabId =
  | 'overview'
  | 'skills'
  | 'inventory'
  | 'magic'
  | 'biography';

export const SHEET_TABS: { id: SheetTabId; label: string }[] = [
  { id: 'overview', label: 'Visão Geral' },
  { id: 'skills', label: 'Perícias' },
  { id: 'inventory', label: 'Inventário' },
  { id: 'magic', label: 'Magias' },
  { id: 'biography', label: 'Biografia' },
];

export type DiceResult = {
  id: number;
  attribute: string;
  dice1: number;
  dice2: number;
  attributeValue: number;
  total: number;
  timestamp: Date;
};
