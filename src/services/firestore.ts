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
  Timestamp,
  deleteField,
  limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Character, Campaign, ChatMessage } from '../types';

// Import the new creature service
import { creatureService } from './firestore/creatureService';
import { campaignRequestService } from './firestore/campaignRequestService';
import { directMessageService } from './firestore/directMessageService';

// Re-export it for easy access
export { creatureService, campaignRequestService, directMessageService };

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

    // Defensive check: ensure campaignId is not undefined or null
    const dataToSave: Partial<typeof characterData> = { ...characterData };
    if (!dataToSave.campaignId) {
      delete dataToSave.campaignId;
    }

    const docRef = await addDoc(collection(db, 'characters'), {
      ...dataToSave,
      createdAt: now,
      updatedAt: now,
    });
    
    console.log('✅ FIREBASE WRITE - Character created with ID:', docRef.id);
    return docRef.id;
  },

  // Create a default character for a user
  async createDefault(userId: string, characterName: string): Promise<string> {
    const defaultCharacter: Omit<Character, 'id' | 'createdAt' | 'updatedAt'> = {
      userId,
      nome: characterName,
      idade: 18,
      nivel: 1,
      anoEscolar: 1,
      dadosEmpenho: 1,
      atributos: { alma: 1, corpo: 1, mente: 1 },
      conceito: { basicos: '', aparencia: '', valores: '', futuro: '' },
      habilidades: { origens: '', praticas: '', teoricas: '', inventario: '' },
      ferimentos: { current: 5, max: 5, modifier: 0 },
      fadiga: { current: 5, max: 5, modifier: 0 },
      selectedCards: [],
      activeCards: [],
      campaignId: undefined,
      isNPC: false,
      marcosCrescimento: {
        fisico: [false, false, false, false, false],
        mental: [false, false, false, false, false],
        emocional: [false, false, false, false, false],
      }
    };
    return this.create(defaultCharacter);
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

  // Update character. A null value removes the field.
  async update(
    id: string,
    updates: { [K in keyof Character]?: Character[K] | null }
  ): Promise<void> {
    console.log('🔥 FIREBASE WRITE - Updating character:', {
      id,
      characterName: updates.nome || 'Unknown',
      fieldsUpdated: Object.keys(updates),
      timestamp: new Date().toISOString()
    });
    
    const docRef = doc(db, 'characters', id);
    
    // Handle null values by using deleteField() and filter out undefined values
    const processedUpdates: Record<string, unknown> = {};
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        // Use deleteField() to remove the field from the document
        processedUpdates[key] = deleteField();
      } else if (value !== undefined) {
        // Keep non-undefined values
        processedUpdates[key] = value;
      }
      // Ignore undefined values (don't include them in the update)
    });
    
    await updateDoc(docRef, {
      ...processedUpdates,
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
  },

  // Real-time listener for all characters in a campaign
  onCampaignCharactersChange(campaignId: string, callback: (characters: Character[]) => void) {
    console.log('👂 FIREBASE LISTENER - Setting up real-time listener for campaign characters:', campaignId);
    const q = query(
      collection(db, 'characters'), 
      where('campaignId', '==', campaignId)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const characters = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Character[];
      
      console.log('📡 FIREBASE LISTENER - Campaign characters data received:', characters.length, 'characters');
      callback(characters);
    });
  }
};

// Campaign CRUD Operations
export const campaignService = {
  // Create a new campaign
  async create(campaignData: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const now = Timestamp.now();
    const playerIds = campaignData.playerIds || [];
    const docRef = await addDoc(collection(db, 'campaigns'), {
      isPublic: false,
      maxPlayers: 4,
      requirements: '',
      ...campaignData,
      playerIds,
      currentPlayersCount: campaignData.currentPlayersCount ?? playerIds.length,
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  },

  onPublicCampaigns(callback: (campaigns: Campaign[]) => void) {
    const q = query(
      collection(db, 'campaigns'),
      where('isPublic', '==', true),
      where('status', 'in', ['planning', 'active']),
      limit(50)
    );
    return onSnapshot(q, (snap) => {
      const campaigns = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Campaign);
      campaigns.sort((a, b) => {
        const aTime = a.updatedAt?.toMillis?.() || 0;
        const bTime = b.updatedAt?.toMillis?.() || 0;
        return bTime - aTime;
      });
      callback(campaigns);
    });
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
      where('gmId', '==', gmId)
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
      where('playerIds', 'array-contains', playerId)
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Campaign[];
  },

  // Campaigns the user runs or plays in, without duplicates
  async getForUser(userId: string): Promise<Campaign[]> {
    const [gmCampaigns, playerCampaigns] = await Promise.all([
      this.getByGmId(userId),
      this.getByPlayerId(userId),
    ]);
    const byId = new Map<string, Campaign>();
    [...gmCampaigns, ...playerCampaigns].forEach((c) => byId.set(c.id!, c));
    return [...byId.values()];
  },

  // Update campaign
  async update(id: string, updates: Partial<Campaign>): Promise<void> {
    const docRef = doc(db, 'campaigns', id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  },

  // Delete campaign
  async delete(id: string): Promise<void> {
    const docRef = doc(db, 'campaigns', id);
    await deleteDoc(docRef);
  },

  // Real-time listener for campaign changes
  onCampaignChange(
    id: string,
    callback: (campaign: Campaign | null) => void,
    onError?: (error: Error) => void
  ) {
    const docRef = doc(db, 'campaigns', id);
    return onSnapshot(
      docRef,
      (doc) => {
        if (doc.exists()) {
          callback({ id: doc.id, ...doc.data() } as Campaign);
        } else {
          callback(null);
        }
      },
      onError
    );
  },

};

// User service for fetching user information
export const userService = {
  // Get user by ID
  async getById(id: string): Promise<{id: string, displayName: string, email: string} | null> {
    const docRef = doc(db, 'users', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return { 
        id: docSnap.id, 
        displayName: data.displayName || 'Usuário',
        email: data.email
      };
    }
    return null;
  },

  // Get multiple users by IDs
  async getByIds(ids: string[]): Promise<{[key: string]: {displayName: string, email: string}}> {
    const users: {[key: string]: {displayName: string, email: string}} = {};
    
    // Fetch all users in parallel
    const promises = ids.map(async (id) => {
      const user = await this.getById(id);
      if (user) {
        users[id] = { displayName: user.displayName, email: user.email };
      }
    });
    
    await Promise.all(promises);
    return users;
  }
};

// Chat service for temporary real-time messages
export const chatService = {
  // Send a message (automatically cleaned up after 24 hours)
  async sendMessage(campaignId: string, messageData: Omit<ChatMessage, 'id' | 'campaignId' | 'timestamp'>): Promise<void> {
    const now = Timestamp.now();
    const chatDoc = {
      ...messageData,
      campaignId,
      timestamp: now,
      // Add TTL field - Firestore will auto-delete after 24 hours
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
    };
    
    await addDoc(collection(db, 'chat_messages'), chatDoc);
  },

  // Real-time listener for campaign chat messages
  onChatMessages(campaignId: string, userId: string, isGM: boolean, callback: (messages: ChatMessage[]) => void) {
    // Simplified query - remove both timestamp filter AND orderBy to avoid any index requirements
    const q = query(
      collection(db, 'chat_messages'),
      where('campaignId', '==', campaignId)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const allMessages = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatMessage[];
      
      // Filter messages from last 24 hours in JavaScript
      const yesterday = Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
      const recentMessages = allMessages.filter(msg => 
        msg.timestamp && msg.timestamp.toMillis() >= yesterday.toMillis()
      );
      
      // Sort messages by timestamp in JavaScript
      const sortedMessages = recentMessages.sort((a, b) => 
        a.timestamp.toMillis() - b.timestamp.toMillis()
      );
      
      // Filter messages based on user permissions
      const visibleMessages = sortedMessages.filter(msg => {
        // Public messages are visible to everyone
        if (!msg.isPrivate) return true;
        
        // Private messages are only visible to:
        // 1. The sender
        // 2. The GM (if user is GM)
        // 3. The target user (if specified)
        if (msg.userId === userId) return true;
        if (isGM) return true;
        if (msg.targetUserId === userId) return true;
        
        return false;
      });
      
      callback(visibleMessages);
    });
  },

};

// User limits service
export const userLimitsService = {
  // Get user limits
  async getUserLimits(userId: string): Promise<{characterLimit: number, campaignLimit: number}> {
    try {
      const limitsDoc = await getDoc(doc(db, 'userLimits', userId));
      if (limitsDoc.exists()) {
        return limitsDoc.data() as {characterLimit: number, campaignLimit: number};
      }
      
      // Fall back to system defaults if no user-specific limits
      const systemDoc = await getDoc(doc(db, 'systemConfig', 'limits'));
      if (systemDoc.exists()) {
        const systemLimits = systemDoc.data();
        return {
          characterLimit: systemLimits.defaultCharacterLimit || 5,
          campaignLimit: systemLimits.defaultCampaignLimit || 3
        };
      }
      
      // Hard-coded fallback
      return {
        characterLimit: 5,
        campaignLimit: 3
      };
    } catch (error) {
      console.error('Error getting user limits:', error);
      return {
        characterLimit: 5,
        campaignLimit: 3
      };
    }
  }
};
