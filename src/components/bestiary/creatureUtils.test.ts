import { expect, it } from 'vitest';
import { groupParticlesByCategory } from './creatureUtils';

it('groups particle names by category and skips unknown ids', () => {
  expect(groupParticlesByCategory(['alterar', 'maior', 'nao-existe', 'abstrato', 'adicao'])).toEqual({
    Função: ['Alterar'],
    Objeto: ['Abstrato'],
    Complemento: ['Maior', 'Adição'],
  });
});

it('returns an empty object for no particles', () => {
  expect(groupParticlesByCategory()).toEqual({});
});
