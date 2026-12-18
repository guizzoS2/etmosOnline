import { describe, expect, it, vi } from 'vitest';
import { makeCharacter } from '../../test/fixtures';
import {
  calculateMaxEstresse,
  calculateMaxFerimentos,
  complementsBetween,
  getEstresseCondition,
  getFerimentosCondition,
  getTimeAgo,
  listNames,
  nextComplementUnlock,
  resourceField,
  resourceMaxima,
  withComplementsForLevel,
  withDerivedMaxima,
} from './utils';

const LEVEL_1_COMPLEMENTS = ['maior', 'menor', 'circulo', 'parede', 'objeto_geral'];

describe('maxima', () => {
  it('wounds: 4 + half of Corpo (rounded down) + modifier', () => {
    expect(calculateMaxFerimentos(0)).toBe(4);
    expect(calculateMaxFerimentos(3)).toBe(5);
    expect(calculateMaxFerimentos(4, 2)).toBe(8);
  });

  it('stress: 4 + Alma + modifier', () => {
    expect(calculateMaxEstresse(0)).toBe(4);
    expect(calculateMaxEstresse(3, -1)).toBe(6);
  });
});

describe('conditions', () => {
  it('wounds: healthy up to max, unconscious up to 4 over, then dead', () => {
    expect(getFerimentosCondition(4, 5).text).toBe('Saudável');
    expect(getFerimentosCondition(5, 5).text).toBe('No limite');
    expect(getFerimentosCondition(9, 5).text).toBe('Inconsciente');
    expect(getFerimentosCondition(10, 5).text).toBe('Morto');
  });

  it('stress: tired, exhausted, then spent', () => {
    expect(getEstresseCondition(5, 6).text).toBe('Saudável');
    expect(getEstresseCondition(6, 6).text).toBe('No limite');
    expect(getEstresseCondition(11, 6).text).toBe('Cansado');
    expect(getEstresseCondition(14, 6).text).toBe('Exausto');
    expect(getEstresseCondition(15, 6).text).toBe('Esgotado');
  });
});

describe('getTimeAgo', () => {
  it('uses seconds, minutes and hours with Portuguese plurals', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));
    const ago = (s: number) => getTimeAgo(new Date(Date.now() - s * 1000));
    expect(ago(1)).toBe('há 1 segundo');
    expect(ago(30)).toBe('há 30 segundos');
    expect(ago(90)).toBe('há 1 minuto');
    expect(ago(600)).toBe('há 10 minutos');
    expect(ago(3600)).toBe('há 1 hora');
    expect(ago(3 * 3600)).toBe('há 3 horas');
    vi.useRealTimers();
  });
});

describe('withDerivedMaxima', () => {
  it('returns the same object when maxima are already right', () => {
    const c = makeCharacter({
      atributos: { alma: 2, corpo: 2, mente: 0 },
      ferimentos: { current: 0, max: 5, modifier: 0 },
      fadiga: { current: 0, max: 6, modifier: 0 },
    });
    expect(withDerivedMaxima(c)).toBe(c);
  });

  it('recomputes maxima from attributes and modifiers', () => {
    const c = makeCharacter({
      atributos: { alma: 3, corpo: 4, mente: 0 },
      ferimentos: { current: 2, max: 0, modifier: 1 },
      fadiga: { current: 1, max: 0, modifier: 2 },
    });
    const next = withDerivedMaxima(c);
    expect(next).not.toBe(c);
    expect(next.ferimentos).toEqual({ current: 2, max: 7, modifier: 1 });
    expect(next.fadiga).toEqual({ current: 1, max: 9, modifier: 2 });
  });
});

describe('resourceMaxima', () => {
  it('ignores a stale stored max', () => {
    const c = makeCharacter({
      atributos: { alma: 4, corpo: 1, mente: 0 },
      ferimentos: { current: 0, max: 5, modifier: 0 },
      fadiga: { current: 0, max: 6, modifier: 0 },
    });
    expect(resourceMaxima(c)).toEqual({ estresse: 8, ferimentos: 4 });
  });
});

describe('withComplementsForLevel', () => {
  it('adds every complement the level unlocks, keeping other cards', () => {
    const next = withComplementsForLevel(makeCharacter({ nivel: 1, selectedCards: ['alterar'] }));
    expect(next.selectedCards).toEqual(['alterar', ...LEVEL_1_COMPLEMENTS]);
  });

  it('drops complements above the level', () => {
    const c = makeCharacter({ nivel: 1, selectedCards: [...LEVEL_1_COMPLEMENTS, 'inerte'] });
    expect(withComplementsForLevel(c).selectedCards).toEqual(LEVEL_1_COMPLEMENTS);
  });

  it('returns the same object when nothing changes', () => {
    const c = makeCharacter({ nivel: 2, selectedCards: [...LEVEL_1_COMPLEMENTS, 'adicao'] });
    expect(withComplementsForLevel(c)).toBe(c);
  });
});

it('resourceField maps stress to fadiga', () => {
  expect(resourceField('estresse')).toBe('fadiga');
  expect(resourceField('ferimentos')).toBe('ferimentos');
});

describe('level changes and complements', () => {
  const ids = (cards: { id: string }[]) => cards.map((c) => c.id);

  it('names the complements that leave or arrive between two levels', () => {
    expect(ids(complementsBetween(2, 1))).toEqual(['adicao']);
    expect(ids(complementsBetween(2, 3))).toEqual(['variacao', 'negacao', 'derivacao']);
    expect(complementsBetween(5, 6)).toEqual([]);
  });

  it('points at the next level that unlocks something', () => {
    expect(nextComplementUnlock(1)).toMatchObject({ level: 2, cards: [{ id: 'adicao' }] });
    expect(nextComplementUnlock(3)?.level).toBe(4);
    expect(nextComplementUnlock(4)).toBeNull();
  });

  it('lists names the way the sheet reads them', () => {
    expect(listNames([])).toBe('');
    expect(listNames([{ name: 'Adição' }])).toBe('Adição');
    expect(listNames([{ name: 'A' }, { name: 'B' }, { name: 'C' }])).toBe('A, B e C');
  });
});
