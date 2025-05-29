import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  onSnapshot,
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Character Types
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
  fadiga: { current: number; max: number };
  ferimentos: { current: number; max: number };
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
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Campaign Types
export interface Campaign {
  id?: string;
  name: string;
  description: string;
  gmId: string;
  playerIds: string[];
  status: 'planning' | 'active' | 'completed';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Character CRUD Operations
export const characterService = {
  // Create a new character
  async create(characterData: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    console.log('🔥 FIREBASE WRITE - Creating character:', {
      name: characterData.nome,
      userId: characterData.userId,
      timestamp: new Date().toISOString()
    });
    
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'characters'), {
      ...characterData,
      createdAt: now,
      updatedAt: now,
    });
    
    console.log('✅ FIREBASE WRITE - Character created with ID:', docRef.id);
    return docRef.id;
  },

  // Get character by ID
  async getById(id: string): Promise<Character | null> {
    console.log('📖 FIREBASE READ - Getting character by ID:', id);
    const docRef = doc(db, 'characters', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      console.log('✅ FIREBASE READ - Character found:', docSnap.data().nome);
      return { id: docSnap.id, ...docSnap.data() } as Character;
    }
    console.log('❌ FIREBASE READ - Character not found for ID:', id);
    return null;
  },

  // Get all characters for a user
  async getByUserId(userId: string): Promise<Character[]> {
    console.log('📖 FIREBASE READ - Getting characters for user:', userId);
    const q = query(
      collection(db, 'characters'), 
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    
    const characters = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Character[];
    
    // Sort by updatedAt in JavaScript instead of Firestore
    characters.sort((a, b) => b.updatedAt.toMillis() - a.updatedAt.toMillis());
    
    console.log('✅ FIREBASE READ - Found', characters.length, 'characters for user');
    return characters;
  },

  // Get characters by campaign ID
  async getByCampaignId(campaignId: string): Promise<Character[]> {
    console.log('📖 FIREBASE READ - Getting characters for campaign:', campaignId);
    const q = query(
      collection(db, 'characters'), 
      where('campaignId', '==', campaignId)
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Character[];
  },

  // Update character
  async update(id: string, updates: Partial<Character>): Promise<void> {
    console.log('🔥 FIREBASE WRITE - Updating character:', {
      id,
      characterName: updates.nome || 'Unknown',
      fieldsUpdated: Object.keys(updates),
      timestamp: new Date().toISOString()
    });
    
    const docRef = doc(db, 'characters', id);
    
    // Remove undefined values to prevent Firestore errors
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    
    await updateDoc(docRef, {
      ...cleanUpdates,
      updatedAt: Timestamp.now(),
    });
    
    console.log('✅ FIREBASE WRITE - Character updated successfully');
  },

  // Delete character
  async delete(id: string): Promise<void> {
    console.log('🔥 FIREBASE WRITE - Deleting character:', id);
    const docRef = doc(db, 'characters', id);
    await deleteDoc(docRef);
    console.log('✅ FIREBASE WRITE - Character deleted successfully');
  },

  // Real-time listener for character changes
  onCharacterChange(id: string, callback: (character: Character | null) => void) {
    console.log('👂 FIREBASE LISTENER - Setting up real-time listener for character:', id);
    const docRef = doc(db, 'characters', id);
    return onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        console.log('📡 FIREBASE LISTENER - Character data received:', doc.data().nome);
        callback({ id: doc.id, ...doc.data() } as Character);
      } else {
        console.log('📡 FIREBASE LISTENER - Character not found');
        callback(null);
      }
    });
  },

  // Real-time listener for user's characters
  onUserCharactersChange(userId: string, callback: (characters: Character[]) => void) {
    console.log('👂 FIREBASE LISTENER - Setting up real-time listener for user characters:', userId);
    const q = query(
      collection(db, 'characters'), 
      where('userId', '==', userId)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const characters = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Character[];
      
      // Sort by updatedAt in JavaScript instead of Firestore
      characters.sort((a, b) => b.updatedAt.toMillis() - a.updatedAt.toMillis());
      
      console.log('📡 FIREBASE LISTENER - User characters data received:', characters.length, 'characters');
      callback(characters);
    });
  }
};

// Campaign CRUD Operations
export const campaignService = {
  // Create a new campaign
  async create(campaignData: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'campaigns'), {
      ...campaignData,
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  },

  // Get campaign by ID
  async getById(id: string): Promise<Campaign | null> {
    const docRef = doc(db, 'campaigns', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Campaign;
    }
    return null;
  },

  // Get campaigns where user is GM
  async getByGmId(gmId: string): Promise<Campaign[]> {
    const q = query(
      collection(db, 'campaigns'), 
      where('gmId', '==', gmId),
      orderBy('updatedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Campaign[];
  },

  // Get campaigns where user is a player
  async getByPlayerId(playerId: string): Promise<Campaign[]> {
    const q = query(
      collection(db, 'campaigns'), 
      where('playerIds', 'array-contains', playerId),
      orderBy('updatedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Campaign[];
  },

  // Update campaign
  async update(id: string, updates: Partial<Campaign>): Promise<void> {
    const docRef = doc(db, 'campaigns', id);
    
    // Remove undefined values to prevent Firestore errors
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    
    await updateDoc(docRef, {
      ...cleanUpdates,
      updatedAt: Timestamp.now(),
    });
  },

  // Add player to campaign
  async addPlayer(campaignId: string, playerId: string): Promise<void> {
    const campaign = await this.getById(campaignId);
    if (campaign && !campaign.playerIds.includes(playerId)) {
      await this.update(campaignId, {
        playerIds: [...campaign.playerIds, playerId]
      });
    }
  },

  // Remove player from campaign
  async removePlayer(campaignId: string, playerId: string): Promise<void> {
    const campaign = await this.getById(campaignId);
    if (campaign) {
      await this.update(campaignId, {
        playerIds: campaign.playerIds.filter(id => id !== playerId)
      });
    }
  },

  // Delete campaign
  async delete(id: string): Promise<void> {
    const docRef = doc(db, 'campaigns', id);
    await deleteDoc(docRef);
  },

  // Real-time listener for campaign changes
  onCampaignChange(id: string, callback: (campaign: Campaign | null) => void) {
    const docRef = doc(db, 'campaigns', id);
    return onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() } as Campaign);
      } else {
        callback(null);
      }
    });
  },

  // Real-time listener for user's campaigns (as GM or player)
  onUserCampaignsChange(userId: string, callback: (campaigns: Campaign[]) => void) {
    // Get campaigns where user is GM
    const gmQuery = query(
      collection(db, 'campaigns'), 
      where('gmId', '==', userId),
      orderBy('updatedAt', 'desc')
    );
    
    // Get campaigns where user is player
    const playerQuery = query(
      collection(db, 'campaigns'), 
      where('playerIds', 'array-contains', userId),
      orderBy('updatedAt', 'desc')
    );

    // Combine both listeners
    const unsubscribeGm = onSnapshot(gmQuery, (gmSnapshot) => {
      const unsubscribePlayer = onSnapshot(playerQuery, (playerSnapshot) => {
        const gmCampaigns = gmSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Campaign[];
        
        const playerCampaigns = playerSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Campaign[];

        // Combine and deduplicate
        const allCampaigns = [...gmCampaigns];
        playerCampaigns.forEach(campaign => {
          if (!allCampaigns.find(c => c.id === campaign.id)) {
            allCampaigns.push(campaign);
          }
        });

        // Sort by updatedAt
        allCampaigns.sort((a, b) => b.updatedAt.toMillis() - a.updatedAt.toMillis());
        
        callback(allCampaigns);
      });
      
      return unsubscribePlayer;
    });

    return unsubscribeGm;
  }
}; 