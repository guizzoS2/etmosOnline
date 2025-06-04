import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { WhitelistEntry, AdminUser } from '../types';

interface AdminContextType {
  admin: AdminUser | null;
  loading: boolean;
  whitelist: WhitelistEntry[];
  signIn: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  addToWhitelist: (email: string) => Promise<void>;
  removeFromWhitelist: (id: string) => Promise<void>;
  toggleWhitelistEntry: (id: string, isActive: boolean) => Promise<void>;
  isEmailWhitelisted: (email: string) => boolean;
}

const AdminContext = createContext<AdminContextType | null>(null);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

interface AdminProviderProps {
  children: ReactNode;
}

export const AdminProvider = ({ children }: AdminProviderProps) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [whitelist, setWhitelist] = useState<WhitelistEntry[]>([]);

  // Load whitelist
  useEffect(() => {
    const loadWhitelist = async () => {
      try {
        const whitelistQuery = query(collection(db, 'whitelist'));
        const snapshot = await getDocs(whitelistQuery);
        const entries = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as WhitelistEntry));
        setWhitelist(entries);
      } catch (error) {
        console.error('Error loading whitelist:', error);
      }
    };

    if (admin) {
      loadWhitelist();
    }
  }, [admin]);

  const signIn = async (email: string, password: string) => {
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      
      // Check if user is admin
      const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
      if (!adminDoc.exists()) {
        await signOut(auth);
        throw new Error('Not authorized as admin');
      }

      setAdmin(adminDoc.data() as AdminUser);
    } catch (error) {
      console.error('Error signing in as admin:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setAdmin(null);
      setWhitelist([]);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const addToWhitelist = async (email: string) => {
    if (!admin) throw new Error('Not authorized');

    try {
      const newEntry: Omit<WhitelistEntry, 'id'> = {
        email: email.toLowerCase(),
        addedBy: admin.id,
        addedAt: new Date(),
        isActive: true
      };

      const docRef = await addDoc(collection(db, 'whitelist'), newEntry);
      setWhitelist(prev => [...prev, { id: docRef.id, ...newEntry }]);
    } catch (error) {
      console.error('Error adding to whitelist:', error);
      throw error;
    }
  };

  const removeFromWhitelist = async (id: string) => {
    if (!admin) throw new Error('Not authorized');

    try {
      await deleteDoc(doc(db, 'whitelist', id));
      setWhitelist(prev => prev.filter(entry => entry.id !== id));
    } catch (error) {
      console.error('Error removing from whitelist:', error);
      throw error;
    }
  };

  const toggleWhitelistEntry = async (id: string, isActive: boolean) => {
    if (!admin) throw new Error('Not authorized');

    try {
      await updateDoc(doc(db, 'whitelist', id), { isActive });
      setWhitelist(prev => prev.map(entry => 
        entry.id === id ? { ...entry, isActive } : entry
      ));
    } catch (error) {
      console.error('Error toggling whitelist entry:', error);
      throw error;
    }
  };

  const isEmailWhitelisted = (email: string) => {
    return whitelist.some(entry => 
      entry.email.toLowerCase() === email.toLowerCase() && entry.isActive
    );
  };

  const value = {
    admin,
    loading,
    whitelist,
    signIn,
    logout,
    addToWhitelist,
    removeFromWhitelist,
    toggleWhitelistEntry,
    isEmailWhitelisted
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}; 