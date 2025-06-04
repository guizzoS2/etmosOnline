export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Character {
  id: string;
  name: string;
  playerId: string;
  class: string;
  aspects: {
    physical: number;
    mental: number;
    social: number;
    mystical: number;
  };
  magicalWords: string[];
  campaignId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  masterId: string;
  players: string[]; // Array of player IDs
  characters: string[]; // Array of character IDs
  sessions: string[]; // Array of session IDs
  status: 'active' | 'paused' | 'finished';
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id: string;
  campaignId: string;
  title: string;
  description: string;
  date: Date;
  notes: string;
  images: string[]; // Array of image URLs
  status: 'scheduled' | 'in-progress' | 'completed';
  createdAt: Date;
  updatedAt: Date;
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