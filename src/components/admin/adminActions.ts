import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import type { AdminUser } from '../../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export async function resetUserPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function deactivateUser(userId: string): Promise<void> {
  await updateDoc(doc(db, 'users', userId), {
    isActive: false,
    updatedAt: new Date(),
  });
}

export async function purgeUserContent(
  userId: string
): Promise<{ characters: number; campaigns: number }> {
  const [charactersSnap, campaignsSnap] = await Promise.all([
    getDocs(query(collection(db, 'characters'), where('userId', '==', userId))),
    getDocs(query(collection(db, 'campaigns'), where('gmId', '==', userId))),
  ]);

  await Promise.all([
    ...charactersSnap.docs.map((d) => deleteDoc(d.ref)),
    ...campaignsSnap.docs.map((d) => deleteDoc(d.ref)),
  ]);

  return {
    characters: charactersSnap.size,
    campaigns: campaignsSnap.size,
  };
}

/** Cria admin em app Firebase secundário para não derrubar a sessão atual. */
export async function createAdminAccount(email: string, password: string): Promise<void> {
  let secondaryApp: FirebaseApp | null = null;
  try {
    secondaryApp = initializeApp(firebaseConfig, `admin-create-${Date.now()}`);
    const secondaryAuth = getAuth(secondaryApp);
    const { user } = await createUserWithEmailAndPassword(
      secondaryAuth,
      email.trim().toLowerCase(),
      password
    );

    const adminData: AdminUser = {
      id: user.uid,
      email: user.email!,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, 'admins', user.uid), adminData);
    await signOut(secondaryAuth);
  } finally {
    if (secondaryApp) {
      await deleteApp(secondaryApp);
    }
  }
}
