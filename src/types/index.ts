import { Timestamp } from 'firebase/firestore';

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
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
  activeCards: any[];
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
  status: 'planning' | 'active' | 'completed' | 'paused';
  gmCards?: any[];
  npcIds?: string[];
  magicCardBoards?: Record<string, any[]>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  imgUrl?: string;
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