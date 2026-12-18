import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';

import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile as firebaseUpdateProfile,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { AuthUser, User, WhitelistEntry } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateProfile: (profile: { displayName?: string; photoURL?: string }) => Promise<void>;
  reauthenticate: (password: string) => Promise<void>;
  extendSession: () => void;
  timeUntilLogout: number | null;
  showWarning: boolean;
  dismissWarning: () => void;
  /** Why the app signed the user out, shown on the login page until they sign in again. */
  sessionEndedReason: string | null;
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
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Session timeout states
  const [timeUntilLogout, setTimeUntilLogout] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [sessionEndedReason, setSessionEndedReason] = useState<string | null>(null);

  // Session timeout configuration (in milliseconds)
  const INACTIVITY_TIMEOUT = 60 * 60 * 1000; // 1 hour
  const ABSOLUTE_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours
  const WARNING_TIME = 5 * 60 * 1000; // 5 minutes warning
  
  // Timer refs
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const absoluteTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionStartTimeRef = useRef<number | null>(null);

  // Clear all timers
  const clearAllTimers = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    if (absoluteTimerRef.current) {
      clearTimeout(absoluteTimerRef.current);
      absoluteTimerRef.current = null;
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setTimeUntilLogout(null);
    setShowWarning(false);
  }, []);

  // Force logout; the login page (where the route guards send the user) explains why.
  const forceLogout = useCallback(
    async (reason: string) => {
      clearAllTimers();
      try {
        setSessionEndedReason(reason);
        await signOut(auth);
        setUser(null);
      } catch (error) {
        console.error('Error during forced logout:', error);
      }
    },
    [clearAllTimers]
  );

  // Start warning countdown
  const startWarningCountdown = useCallback(() => {
    setShowWarning(true);
    setTimeUntilLogout(WARNING_TIME);
    
    countdownIntervalRef.current = setInterval(() => {
      setTimeUntilLogout(prev => {
        if (prev && prev <= 1000) {
          forceLogout('Você saiu da conta depois de 1 hora sem atividade.');
          return null;
        }
        return prev ? prev - 1000 : null;
      });
    }, 1000);
  }, [forceLogout, WARNING_TIME]);

  // Reset inactivity timer
  const resetInactivityTimer = useCallback(() => {
    if (!user) return;
    
    // Clear existing timers
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    
    // Hide warning if shown
    setShowWarning(false);
    setTimeUntilLogout(null);
    
    // Set warning timer (5 minutes before logout)
    warningTimerRef.current = setTimeout(() => {
      startWarningCountdown();
    }, INACTIVITY_TIMEOUT - WARNING_TIME);
    
    // Set inactivity timer (full timeout)
    inactivityTimerRef.current = setTimeout(() => {
      forceLogout('Você saiu da conta depois de 1 hora sem atividade.');
    }, INACTIVITY_TIMEOUT);
  }, [user, INACTIVITY_TIMEOUT, WARNING_TIME, startWarningCountdown, forceLogout]);

  // Handle user activity
  const handleActivity = useCallback(() => {
    if (user) {
      resetInactivityTimer();
    }
  }, [user, resetInactivityTimer]);

  // Setup activity listeners
  useEffect(() => {
    if (!user) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [user, handleActivity]);

  // Start session timers when user logs in
  const startSessionTimers = useCallback(() => {
    sessionStartTimeRef.current = Date.now();
    setSessionEndedReason(null);
    resetInactivityTimer();
    
    // Set absolute timeout (24 hours)
    absoluteTimerRef.current = setTimeout(() => {
      forceLogout('Por segurança, a sessão termina após 24 horas.');
    }, ABSOLUTE_TIMEOUT);
  }, [resetInactivityTimer, forceLogout, ABSOLUTE_TIMEOUT]);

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
            });
            setLoading(false);
            return;
          }

          // For regular users, get user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as AuthUser;
            if (userData.isActive === false) {
              await signOut(auth);
              setUser(null);
            } else {
              setUser(userData);
            }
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
    } catch (error: unknown) {
      console.error('Error checking whitelist:', error);
      // If permissions error, throw a more user-friendly error
      const { code, message } = (error ?? {}) as { code?: string; message?: string };
      if (code === 'permission-denied' || message?.includes('insufficient permissions')) {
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
    } catch (error: unknown) {
      console.error('Error signing up:', error);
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
        });
        startSessionTimers();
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
        const userData = userDoc.data() as AuthUser;
        if (userData.isActive === false) {
          await signOut(auth);
          throw new Error('Esta conta foi desativada. Entre em contato com o administrador.');
        }
        await setDoc(
          doc(db, 'users', firebaseUser.uid),
          { lastLoginAt: new Date(), updatedAt: new Date() },
          { merge: true }
        );
        setUser(userData);
        startSessionTimers();
      }
    } catch (error: unknown) {
      console.error('Error signing in:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      clearAllTimers();
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  // Reauthenticate for sensitive operations
  const reauthenticate = async (password: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('No user logged in');
    }
    
    const credential = EmailAuthProvider.credential(auth.currentUser.email, password);
    await reauthenticateWithCredential(auth.currentUser, credential);
  };

  // Extend session (dismiss warning and reset timers)
  const extendSession = useCallback(() => {
    if (user) {
      setShowWarning(false);
      setTimeUntilLogout(null);
      resetInactivityTimer();
    }
  }, [user, resetInactivityTimer]);

  // Dismiss warning without extending session
  const dismissWarning = useCallback(() => {
    setShowWarning(false);
  }, []);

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
      const firestoreData: Partial<Pick<User, 'displayName' | 'photoURL' | 'updatedAt'>> = {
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
    reauthenticate,
    extendSession,
    timeUntilLogout,
    showWarning,
    dismissWarning,
    sessionEndedReason,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 