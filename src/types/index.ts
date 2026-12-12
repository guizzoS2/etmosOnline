import { Timestamp } from 'firebase/firestore';

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

/** The signed-in user as the app sees it: a profile plus the flags auth adds. */
export type AuthUser = User & { isAdmin?: boolean; isActive?: boolean };

/** A magic particle card (see lib/magicCardsData). */
export interface MagicCard {
  id: string;
  name: string;
  abbr: string;
  category: string;
  requiredLevel?: number;
}

export interface Character {
  id?: string;
  userId: string;
  campaignId?: string;
  nome: string;
  anoEscolar: number;
  idade: number;
  nivel: number;
  dadosEmpenho: number;
  atributos: {
    alma: number;
    corpo: number;
    mente: number;
  };
  fadiga: { current: number; max: number; modifier: number };
  ferimentos: { current: number; max: number; modifier: number };
  marcosCrescimento: {
    fisico: boolean[];
    mental: boolean[];
    emocional: boolean[];
  };
  conceito: {
    basicos: string;
    aparencia: string;
    valores: string;
    futuro: string;
  };
  habilidades: {
    origens: string;
    praticas: string;
    teoricas: string;
    inventario: string;
  };
  selectedCards: string[];
  activeCards: MagicCard[];
  isNPC?: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Campaign {
  id?: string;
  name: string;
  description: string;
  gmId: string;
  playerIds: string[];
  npcIds?: string[];
  creatureIds?: string[];
  status: 'planning' | 'active' | 'completed' | 'paused';
  gmCards?: MagicCard[];
  magicCardBoards?: Record<string, MagicCard[]>;
  /** Mesa listada no mural público */
  isPublic?: boolean;
  /** Limite de jogadores (não inclui o GM) */
  maxPlayers?: number;
  /** Contagem sincronizada de playerIds.length */
  currentPlayersCount?: number;
  /** Requisitos para ingressar (nível, horário, etc.) */
  requirements?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  imgUrl?: string;
}

export type CampaignRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface CampaignRequest {
  id?: string;
  campaignId: string;
  applicantId: string;
  status: CampaignRequestStatus;
  message: string;
  createdAt: Timestamp;
  /** Denormalizado para listagens do mural / GM */
  campaignName?: string;
  applicantName?: string;
}

export type DirectMessageType =
  | 'text'
  | 'campaign_invite'
  | 'character_share'
  | 'creature_share';

export interface DirectChat {
  id?: string;
  participants: string[];
  lastMessage: string;
  updatedAt: Timestamp;
  createdAt: Timestamp;
}

export interface DirectMessage {
  id?: string;
  senderId: string;
  text: string;
  type: DirectMessageType;
  refId?: string;
  /** Rótulo denormalizado para cards de preview */
  previewLabel?: string;
  createdAt: Timestamp;
}

export interface Enemy {
  id?: string;
  campaignId: string;
  name: string;
  hp: { current: number; max: number };
  stress: { current: number; max: number };
  atributos: {
    alma: number;
    corpo: number;
    mente: number;
  };
  desire: string;
  weakness: string;
  bonuses: string;
  abilities: string;
  cards: any[];
  magicSpells: any[];
  usedSpells: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ChatMessage {
  id?: string;
  campaignId: string;
  userId: string;
  userName: string;
  message: string;
  type: 'message' | 'dice' | 'private-dice';
  timestamp: Timestamp;
  diceResult?: {
    dice1: number;
    dice2: number;
    bonus: number;
    total: number;
    attribute: string;
  };
  isPrivate?: boolean;
  targetUserId?: string;
}

export interface WhitelistEntry {
  id: string;
  email: string;
  addedBy: string;
  addedAt: Date;
  isActive: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface Creature {
  id?: string;
  nome: string;
  description: string;
  comportamento: string;
  complexidade: string;
  nivel: number;
  tags: string[];
  isPrivate: boolean;
  atributos: {
    alma: number;
    corpo: number;
    mente: number;
  };
  limite_ferimento: number;
  limite_estresse: number;
  movimentacao: string;
  comunicacao: string;
  aptidoes: string;
  ataques: string;
  particulas: string[];
  favoritedBy: string[];
  upvotes: number;
  downvotes: number;
  upvotedBy: string[];
  downvotedBy: string[];
  createdBy: string;
  createdAt: Timestamp;
}

export const tagSuggestions = [
  "Boss", "Minion", "Folclore", "Terror", "Fantasia", "Hostil", "Amigável",
  "Mágico", "Animal", "Humanoide", "Etéreo", "Ancestral"
]; 