import { config } from 'dotenv';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import type { AdminUser } from '../types';

// Load environment variables
config();

// Initialize Firebase
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function initializeAdmin() {
  try {
    // Create auth user
    const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, 'admin@etmos.com', 'fantasticVoice123');
    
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
    process.exit(0);
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('Admin account already exists');
      process.exit(0);
    } else {
      console.error('Failed to initialize admin account:', error);
      process.exit(1);
    }
  }
}

initializeAdmin(); 