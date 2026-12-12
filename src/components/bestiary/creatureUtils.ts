import { magicCardsData } from '../../lib/magicCardsData';
import type { CreatureFormValues } from './CreatureForm';

/** Particle categories in the order a creature sheet lists them. */
export const PARTICLE_CATEGORIES = ['Função', 'Objeto', 'Característica', 'Complemento'] as const;

const particleById = new Map(
  Object.values(magicCardsData)
    .flat()
    .map((p) => [p.id, { name: p.name, category: p.category }])
);

/** Particle names grouped by category; unknown ids are skipped. */
export function groupParticlesByCategory(particleIds: string[] = []): Record<string, string[]> {
  return particleIds.reduce(
    (acc, id) => {
      const particle = particleById.get(id);
      if (particle) (acc[particle.category] ??= []).push(particle.name);
      return acc;
    },
    {} as Record<string, string[]>
  );
}

/** Starting values for a new creature. */
export const emptyCreatureForm: CreatureFormValues = {
  nome: '',
  description: '',
  comportamento: '',
  complexidade: 'Regular',
  nivel: 1,
  tags: [],
  isPrivate: false,
  atributos: { alma: 1, corpo: 1, mente: 1 },
  limite_ferimento: 5,
  limite_estresse: 5,
  movimentacao: '',
  comunicacao: '',
  aptidoes: '',
  ataques: '',
  particulas: [],
};
