import { describe, expect, it } from 'vitest';
import { makeCharacter } from '../../test/fixtures';
import type { ChatMessage, Creature } from '../../types';
import { FREE_SOURCE, buildRollSources, privateRollLabel, rollFor, rollMessage } from './rolls';

const lia = makeCharacter({ id: 'lia', nome: 'Lia', atributos: { alma: 3, corpo: 1, mente: 2 } });
const npc = makeCharacter({ id: 'dir', nome: 'Diretora', atributos: { alma: 2, corpo: 0, mente: 4 } });
const wolf = { id: 'wolf', nome: 'Lobisomem', atributos: { alma: 0, corpo: 3, mente: 1 } } as Creature;
const sixes = () => 6;

describe('buildRollSources', () => {
  it('gives a player their characters and the free roll', () => {
    const sources = buildRollSources({ isGM: false, characters: [lia], npcs: [npc], creatures: [wolf] });
    expect(sources.map((s) => s.id)).toEqual(['char:lia', 'free']);
  });

  it('gives the GM NPCs and creatures too', () => {
    const sources = buildRollSources({ isGM: true, characters: [], npcs: [npc], creatures: [wolf] });
    expect(sources.map((s) => `${s.group}:${s.name}`)).toEqual([
      'NPCs:Diretora',
      'Criaturas:Lobisomem',
      'Livre:Rolagem livre',
    ]);
  });
});

describe('rollFor', () => {
  it('adds the attribute and the extra bonus', () => {
    const [source] = buildRollSources({ isGM: true, characters: [], npcs: [], creatures: [wolf] });
    expect(rollFor(source, 'corpo', 1, sixes)).toMatchObject({
      bonus: 4,
      total: 16,
      attribute: 'Corpo',
      source: 'Lobisomem',
    });
  });

  it('uses only the typed bonus for a free roll', () => {
    expect(rollFor(FREE_SOURCE, 'alma', -2, sixes)).toMatchObject({ bonus: -2, total: 10, attribute: 'Livre' });
  });
});

describe('rollMessage', () => {
  const roll = rollFor(FREE_SOURCE, 'alma', 0, sixes);
  const who = { userId: 'u', userName: 'U', gmId: 'gm' };

  it('posts a public roll for everyone', () => {
    const m = rollMessage(roll, { ...who, isGM: false, visibility: 'public' });
    expect(m).toMatchObject({ type: 'dice', isPrivate: false });
    expect(m).not.toHaveProperty('targetUserId');
  });

  it('addresses a player private roll to the GM', () => {
    const m = rollMessage(roll, { ...who, isGM: false, visibility: 'private' });
    expect(m).toMatchObject({ type: 'private-dice', isPrivate: true, targetUserId: 'gm' });
  });

  it('keeps a GM secret roll to the GM alone', () => {
    const m = rollMessage(roll, { ...who, isGM: true, visibility: 'private' });
    expect(m).toMatchObject({ isPrivate: true });
    expect(m).not.toHaveProperty('targetUserId');
  });
});

describe('privateRollLabel', () => {
  const base = { userId: 'ana', isPrivate: true, targetUserId: 'gm' } as ChatMessage;
  it('reads from each side', () => {
    expect(privateRollLabel(base, 'ana')).toBe('Só o Mestre vê');
    expect(privateRollLabel(base, 'gm')).toBe('Só para você');
    expect(privateRollLabel({ ...base, userId: 'gm', targetUserId: undefined }, 'gm')).toBe(
      'Secreta · só você vê'
    );
    expect(privateRollLabel({ ...base, isPrivate: false }, 'ana')).toBeNull();
  });
});
