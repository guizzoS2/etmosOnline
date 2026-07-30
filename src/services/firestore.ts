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
  Timestamp,
  deleteField,
  setDoc,
  limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';
import type { Character, Campaign, Enemy, ChatMessage, AdminUser } from '../types';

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
    const dataToSave: any = { ...characterData };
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

  // Update character
  async update(id: string, updates: Partial<Character>): Promise<void> {
    console.log('🔥 FIREBASE WRITE - Updating character:', {
      id,
      characterName: updates.nome || 'Unknown',
      fieldsUpdated: Object.keys(updates),
      timestamp: new Date().toISOString()
    });
    
    const docRef = doc(db, 'characters', id);
    
    // Handle null values by using deleteField() and filter out undefined values
    const processedUpdates: any = {};
    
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

  async getPublicCampaigns(): Promise<Campaign[]> {
    const q = query(
      collection(db, 'campaigns'),
      where('isPublic', '==', true),
      where('status', 'in', ['planning', 'active']),
      limit(50)
    );
    const snap = await getDocs(q);
    const campaigns = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Campaign);
    return campaigns.sort((a, b) => {
      const aTime = a.updatedAt?.toMillis?.() || 0;
      const bTime = b.updatedAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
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

  // Update campaign
  async update(id: string, updates: Partial<Campaign>): Promise<void> {
    const docRef = doc(db, 'campaigns', id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  },

  async addPlayer(campaignId: string, playerId: string): Promise<void> {
    const campaign = await this.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }
    
    if (campaign.playerIds.includes(playerId)) {
      return;
    }
    
    const updatedPlayerIds = [...campaign.playerIds, playerId];
    await this.update(campaignId, {
      playerIds: updatedPlayerIds,
      currentPlayersCount: updatedPlayerIds.length,
    });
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
      where('gmId', '==', userId)
    );
    
    // Get campaigns where user is player
    const playerQuery = query(
      collection(db, 'campaigns'), 
      where('playerIds', 'array-contains', userId)
    );

    let gmCampaigns: Campaign[] = [];
    let playerCampaigns: Campaign[] = [];

    const updateCombinedCampaigns = () => {
      // Combine and deduplicate
      const allCampaigns = [...gmCampaigns];
      playerCampaigns.forEach(campaign => {
        if (!allCampaigns.find(c => c.id === campaign.id)) {
          allCampaigns.push(campaign);
        }
      });

      // Sort by updatedAt on client side
      allCampaigns.sort((a, b) => {
        const aTime = a.updatedAt?.toMillis() || 0;
        const bTime = b.updatedAt?.toMillis() || 0;
        return bTime - aTime;
      });
      
      callback(allCampaigns);
    };

    // Set up GM campaigns listener
    const unsubscribeGm = onSnapshot(gmQuery, (gmSnapshot) => {
      gmCampaigns = gmSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Campaign[];
      updateCombinedCampaigns();
    });
    
    // Set up player campaigns listener
    const unsubscribePlayer = onSnapshot(playerQuery, (playerSnapshot) => {
      playerCampaigns = playerSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Campaign[];
      updateCombinedCampaigns();
    });

    // Return cleanup function that unsubscribes both listeners
    return () => {
      unsubscribeGm();
      unsubscribePlayer();
    };
  }
};

// Enemy CRUD Operations
export const enemyService = {
  // Create a new enemy
  async create(enemyData: Omit<Enemy, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    console.log('🔥 FIREBASE WRITE - Creating enemy:', {
      name: enemyData.name,
      campaignId: enemyData.campaignId,
      timestamp: new Date().toISOString()
    });
    
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'enemies'), {
      ...enemyData,
      createdAt: now,
      updatedAt: now,
    });
    
    console.log('✅ FIREBASE WRITE - Enemy created with ID:', docRef.id);
    return docRef.id;
  },

  // Get enemy by ID
  async getById(id: string): Promise<Enemy | null> {
    console.log('📖 FIREBASE READ - Getting enemy by ID:', id);
    const docRef = doc(db, 'enemies', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      console.log('✅ FIREBASE READ - Enemy found:', docSnap.data().name);
      return { id: docSnap.id, ...docSnap.data() } as Enemy;
    }
    console.log('❌ FIREBASE READ - Enemy not found for ID:', id);
    return null;
  },

  // Get enemies by campaign ID
  async getByCampaignId(campaignId: string): Promise<Enemy[]> {
    console.log('📖 FIREBASE READ - Getting enemies for campaign:', campaignId);
    const q = query(
      collection(db, 'enemies'), 
      where('campaignId', '==', campaignId),
      orderBy('updatedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const enemies = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Enemy[];
    
    console.log('✅ FIREBASE READ - Found', enemies.length, 'enemies for campaign');
    return enemies;
  },

  // Update enemy
  async update(id: string, updates: Partial<Enemy>): Promise<void> {
    console.log('🔥 FIREBASE WRITE - Updating enemy:', {
      id,
      enemyName: updates.name || 'Unknown',
      fieldsUpdated: Object.keys(updates),
      timestamp: new Date().toISOString()
    });
    
    const docRef = doc(db, 'enemies', id);
    
    // Remove undefined values to prevent Firestore errors
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    
    await updateDoc(docRef, {
      ...cleanUpdates,
      updatedAt: Timestamp.now(),
    });
    
    console.log('✅ FIREBASE WRITE - Enemy updated successfully');
  },

  // Delete enemy
  async delete(id: string): Promise<void> {
    console.log('🔥 FIREBASE WRITE - Deleting enemy:', id);
    const docRef = doc(db, 'enemies', id);
    await deleteDoc(docRef);
    console.log('✅ FIREBASE WRITE - Enemy deleted successfully');
  },

  // Real-time listener for campaign enemies
  onCampaignEnemiesChange(campaignId: string, callback: (enemies: Enemy[]) => void) {
    console.log('👂 FIREBASE LISTENER - Setting up real-time listener for campaign enemies:', campaignId);
    const q = query(
      collection(db, 'enemies'), 
      where('campaignId', '==', campaignId),
      orderBy('updatedAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const enemies = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Enemy[];
      
      console.log('📡 FIREBASE LISTENER - Campaign enemies data received:', enemies.length, 'enemies');
      callback(enemies);
    });
  }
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

  // Clean up old messages (call this periodically or on app startup)
  async cleanupOldMessages(): Promise<void> {
    // Get all chat messages and filter in JavaScript to avoid index requirements
    const q = query(collection(db, 'chat_messages'));
    
    const snapshot = await getDocs(q);
    const yesterday = Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
    
    const batch: Promise<void>[] = [];
    
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.timestamp && data.timestamp.toMillis() < yesterday.toMillis()) {
        batch.push(deleteDoc(doc.ref));
      }
    });
    
    if (batch.length > 0) {
      await Promise.all(batch);
      console.log(`🧹 Cleaned up ${batch.length} old chat messages`);
    }
  }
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

// Admin service for managing admin accounts
export const adminService = {
  // Initialize admin account
  async initializeAdmin(email: string, password: string): Promise<void> {
    try {
      // Create auth user
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create admin document
      const adminData: AdminUser = {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await setDoc(doc(db, 'admins', firebaseUser.uid), adminData);
      console.log('✅ Admin account initialized successfully');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        console.log('Admin account already exists');
      } else {
        console.error('Error initializing admin account:', error);
        throw error;
      }
    }
  }
}; 