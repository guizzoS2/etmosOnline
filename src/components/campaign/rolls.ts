import type { Character, ChatMessage, Creature } from '../../types';

export type AttributeKey = 'alma' | 'corpo' | 'mente';

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  alma: 'Alma',
  corpo: 'Corpo',
  mente: 'Mente',
};

/** Who or what a roll is made for, as offered in "Rolar como". */
export type RollSource = {
  id: string;
  group: 'Personagens' | 'NPCs' | 'Criaturas' | 'Livre';
  name: string;
  /** Absent for a free roll, whose bonus is typed in. */
  atributos?: Record<AttributeKey, number>;
};

/** Players: everyone sees, or only the GM. GM: everyone sees, or only the GM (secret). */
export type RollVisibility = 'public' | 'private';

export const FREE_SOURCE: RollSource = { id: 'free', group: 'Livre', name: 'Rolagem livre' };

export function buildRollSources({
  isGM,
  characters,
  npcs,
  creatures,
}: {
  isGM: boolean;
  characters: Character[];
  npcs: Character[];
  creatures: Creature[];
}): RollSource[] {
  const sources: RollSource[] = characters.map((c) => ({
    id: `char:${c.id}`,
    group: 'Personagens',
    name: c.nome || 'Personagem',
    atributos: c.atributos,
  }));
  if (isGM) {
    npcs.forEach((n) =>
      sources.push({ id: `npc:${n.id}`, group: 'NPCs', name: n.nome || 'NPC', atributos: n.atributos })
    );
    creatures.forEach((c) =>
      sources.push({ id: `creature:${c.id}`, group: 'Criaturas', name: c.nome, atributos: c.atributos })
    );
  }
  sources.push(FREE_SOURCE);
  return sources;
}

export type Roll = {
  dice1: number;
  dice2: number;
  bonus: number;
  total: number;
  attribute: string;
  source: string;
};

export function rollFor(
  source: RollSource,
  attribute: AttributeKey,
  extraBonus: number,
  d6: () => number = () => Math.floor(Math.random() * 6) + 1
): Roll {
  const dice1 = d6();
  const dice2 = d6();
  const base = source.atributos ? source.atributos[attribute] : 0;
  const bonus = base + extraBonus;
  return {
    dice1,
    dice2,
    bonus,
    total: dice1 + dice2 + bonus,
    attribute: source.atributos ? ATTRIBUTE_LABELS[attribute] : 'Livre',
    source: source.atributos ? source.name : 'Rolagem livre',
  };
}

/** The chat entry for a roll. A player's private roll is addressed to the GM. */
export function rollMessage(
  roll: Roll,
  {
    userId,
    userName,
    isGM,
    gmId,
    visibility,
  }: { userId: string; userName: string; isGM: boolean; gmId: string; visibility: RollVisibility }
): Omit<ChatMessage, 'id' | 'campaignId' | 'timestamp'> {
  const isPrivate = visibility === 'private';
  return {
    userId,
    userName,
    message: `Rolagem de ${roll.attribute} (${roll.source}): ${roll.total}`,
    type: isPrivate ? 'private-dice' : 'dice',
    isPrivate,
    ...(isPrivate && !isGM ? { targetUserId: gmId } : {}),
    diceResult: {
      dice1: roll.dice1,
      dice2: roll.dice2,
      bonus: roll.bonus,
      total: roll.total,
      attribute: roll.attribute,
      source: roll.source,
    },
  };
}

export function formatModifier(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

/** Badge text for a private roll, from the reader's side. */
export function privateRollLabel(msg: ChatMessage, viewerId: string | undefined): string | null {
  if (!msg.isPrivate) return null;
  if (msg.targetUserId) return msg.userId === viewerId ? 'Só o Mestre vê' : 'Só para você';
  return 'Secreta · só você vê';
}
