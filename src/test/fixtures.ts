import type { Timestamp } from 'firebase/firestore';
import type { Campaign, Character } from '../types';

const ts = { toDate: () => new Date(0) } as unknown as Timestamp;

/** A level-1 character with every field filled; override what a test cares about. */
export function makeCharacter(overrides: Partial<Character> = {}): Character {
  return {
    id: 'char-1',
    userId: 'user-1',
    nome: 'Herói',
    anoEscolar: 1,
    idade: 15,
    nivel: 1,
    dadosEmpenho: 0,
    atributos: { alma: 2, corpo: 2, mente: 2 },
    fadiga: { current: 0, max: 6, modifier: 0 },
    ferimentos: { current: 0, max: 5, modifier: 0 },
    marcosCrescimento: {
      fisico: [false, false, false, false, false],
      mental: [false, false, false, false, false],
      emocional: [false, false, false, false, false],
    },
    conceito: { basicos: '', aparencia: '', valores: '', futuro: '' },
    habilidades: { origens: '', praticas: '', teoricas: '', inventario: '' },
    selectedCards: [],
    activeCards: [],
    createdAt: ts,
    updatedAt: ts,
    ...overrides,
  };
}

export function makeCampaign(overrides: Partial<Campaign> = {}): Campaign {
  return {
    id: 'camp-1',
    name: 'Campanha',
    description: '',
    gmId: 'gm-1',
    playerIds: [],
    status: 'active',
    createdAt: ts,
    updatedAt: ts,
    ...overrides,
  };
}
