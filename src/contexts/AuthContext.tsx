import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile as firebaseUpdateProfile,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { User, WhitelistEntry } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateProfile: (profile: { displayName?: string; photoURL?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Check if user is admin first
          const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
          if (adminDoc.exists()) {
            // Set admin as user for navigation purposes
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              displayName: 'Administrator',
              createdAt: new Date(),
              updatedAt: new Date(),
              isAdmin: true
            } as User & { isAdmin: boolean });
            setLoading(false);
            return;
          }

          // For regular users, get user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data() as User);
          } else {
            // If user document doesn't exist but Firebase auth user exists,
            // this might be a legacy user - handle gracefully
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              displayName: firebaseUser.displayName || 'User',
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Helper function to check if email is whitelisted
  const isEmailWhitelisted = async (email: string): Promise<boolean> => {
    try {
      // First, try to authenticate with a temporary anonymous user to read whitelist
      const whitelistQuery = query(collection(db, 'whitelist'));
      const snapshot = await getDocs(whitelistQuery);
      const entries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as WhitelistEntry));
      
      return entries.some(entry => 
        entry.email.toLowerCase() === email.toLowerCase() && entry.isActive
      );
    } catch (error: any) {
      console.error('Error checking whitelist:', error);
      // If permissions error, throw a more user-friendly error
      if (error.code === 'permission-denied' || error.message?.includes('insufficient permissions')) {
        throw new Error('Sistema de whitelist não configurado corretamente. Entre em contato com o administrador.');
      }
      throw new Error('Erro ao verificar autorização. Tente novamente.');
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      // First check if email is whitelisted
      const isWhitelisted = await isEmailWhitelisted(email);
      if (!isWhitelisted) {
        throw new Error('Este email não está autorizado para criar uma conta. Entre em contato com o administrador.');
      }

      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);

      // Fetch system default limits *after* user is created
      const limitsDoc = await getDoc(doc(db, 'systemConfig', 'limits'));
      const defaultLimits = limitsDoc.exists()
        ? limitsDoc.data()
        : { defaultCharacterLimit: 5, defaultCampaignLimit: 3 };

      await firebaseUpdateProfile(firebaseUser, { displayName });

      const newUser: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Only add photoURL if it exists
      if (firebaseUser.photoURL) {
        newUser.photoURL = firebaseUser.photoURL;
      }

      // Set user document and their limits
      await Promise.all([
        setDoc(doc(db, 'users', firebaseUser.uid), newUser),
        setDoc(doc(db, 'userLimits', firebaseUser.uid), {
          characterLimit: defaultLimits.defaultCharacterLimit,
          campaignLimit: defaultLimits.defaultCampaignLimit,
          createdAt: new Date(),
          createdBy: 'system'
        })
      ]);

      setUser(newUser);
    } catch (error: any) {
      console.error('Error signing up:', error);
      // Re-throw with the original message if it's our whitelist error
      if (error.message && error.message.includes('não está autorizado')) {
        throw error;
      }
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      
      // Check if user is admin first
      const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
      if (adminDoc.exists()) {
        // Set admin as user for navigation purposes
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          displayName: 'Administrator',
          createdAt: new Date(),
          updatedAt: new Date(),
          isAdmin: true
        } as User & { isAdmin: boolean });
        return;
      }

      // For regular users, check whitelist
      const isWhitelisted = await isEmailWhitelisted(email);
      if (!isWhitelisted) {
        await signOut(auth);
        throw new Error('Este email não está autorizado para acessar a plataforma. Entre em contato com o administrador.');
      }

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (userDoc.exists()) {
        setUser(userDoc.data() as User);
      }
    } catch (error: any) {
      console.error('Error signing in:', error);
      // Re-throw with the original message if it's our whitelist error
      if (error.message.includes('não está autorizado')) {
        throw error;
      }
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updatePassword = async (newPassword: string) => {
    if (!auth.currentUser) {
      throw new Error('No user logged in');
    }
    await firebaseUpdatePassword(auth.currentUser, newPassword);
  };

  const updateProfile = async (profile: { displayName?: string; photoURL?: string }) => {
    if (!auth.currentUser) {
      throw new Error('No user logged in');
    }
    await firebaseUpdateProfile(auth.currentUser, profile);
    
    // Update local user state
    if (user) {
      const updatedUser = {
        ...user,
        updatedAt: new Date(),
      };

      // Only update fields that are provided
      if (profile.displayName !== undefined) {
        updatedUser.displayName = profile.displayName;
      }
      if (profile.photoURL !== undefined) {
        updatedUser.photoURL = profile.photoURL;
      }

      setUser(updatedUser);
      
      // Prepare data for Firestore (remove undefined values)
      const firestoreData: any = {
        updatedAt: updatedUser.updatedAt,
      };
      
      if (profile.displayName !== undefined) {
        firestoreData.displayName = profile.displayName;
      }
      if (profile.photoURL !== undefined) {
        firestoreData.photoURL = profile.photoURL;
      }
      
      // Update Firestore
      await setDoc(doc(db, 'users', user.id), firestoreData, { merge: true });
    }
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    logout,
    resetPassword,
    updatePassword,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 