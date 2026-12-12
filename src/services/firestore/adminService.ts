import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import type { AdminUser } from '../../types';
import {
  DEFAULT_SYSTEM_LIMITS,
  type AdminSystemLimits,
  type AdminUserStats,
  type AdminWhitelistEntry,
} from '../../components/admin/types';

export type AdminLogAction =
  | 'reset-password'
  | 'deactivate-user'
  | 'reactivate-user'
  | 'purge-content'
  | 'create-admin'
  | 'whitelist-add'
  | 'whitelist-toggle'
  | 'whitelist-remove'
  | 'update-limits';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object' && 'toDate' in value) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

/**
 * Registra uma ação administrativa em `adminLogs`. Nunca derruba a ação
 * principal: se o log falhar, só avisa no console.
 */
async function logAdminAction(
  action: AdminLogAction,
  details: Record<string, string | number | boolean | null> = {}
): Promise<void> {
  const adminId = auth.currentUser?.uid;
  if (!adminId) return;
  try {
    await addDoc(collection(db, 'adminLogs'), {
      adminId,
      adminEmail: auth.currentUser?.email ?? null,
      action,
      ...details,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Falha ao registrar log administrativo', err);
  }
}

// ---------- Limites do sistema ----------

export async function getSystemLimits(): Promise<AdminSystemLimits> {
  const snap = await getDoc(doc(db, 'systemConfig', 'limits'));
  if (!snap.exists()) return DEFAULT_SYSTEM_LIMITS;
  const data = snap.data();
  return {
    defaultCharacterLimit: data.defaultCharacterLimit ?? DEFAULT_SYSTEM_LIMITS.defaultCharacterLimit,
    defaultCampaignLimit: data.defaultCampaignLimit ?? DEFAULT_SYSTEM_LIMITS.defaultCampaignLimit,
  };
}

export async function saveSystemLimits(limits: AdminSystemLimits): Promise<void> {
  await setDoc(doc(db, 'systemConfig', 'limits'), {
    ...limits,
    updatedAt: new Date(),
    updatedBy: auth.currentUser?.uid ?? null,
  });
  await logAdminAction('update-limits', { ...limits });
}

// ---------- Whitelist ----------

export async function getWhitelist(): Promise<AdminWhitelistEntry[]> {
  const snapshot = await getDocs(collection(db, 'whitelist'));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      email: data.email ?? '',
      addedBy: data.addedBy ?? '',
      isActive: data.isActive !== false,
      addedAt: toDate(data.addedAt) || new Date(),
    };
  });
}

export async function addWhitelistEntry(email: string): Promise<AdminWhitelistEntry> {
  const entry = {
    email: email.trim().toLowerCase(),
    addedBy: auth.currentUser?.uid ?? '',
    addedAt: new Date(),
    isActive: true,
  };
  const ref = doc(collection(db, 'whitelist'));
  await setDoc(ref, entry);
  await logAdminAction('whitelist-add', { email: entry.email });
  return { id: ref.id, ...entry };
}

export async function setWhitelistEntryActive(
  entry: AdminWhitelistEntry,
  isActive: boolean
): Promise<void> {
  await updateDoc(doc(db, 'whitelist', entry.id), { isActive });
  await logAdminAction('whitelist-toggle', { email: entry.email, isActive });
}

export async function removeWhitelistEntry(entry: AdminWhitelistEntry): Promise<void> {
  await deleteDoc(doc(db, 'whitelist', entry.id));
  await logAdminAction('whitelist-remove', { email: entry.email });
}

// ---------- Usuários ----------

type LatestItem = { count: number; lastAt: Date | null; lastName: string | null };

function tallyByOwner(
  docs: { data: () => Record<string, unknown> }[],
  ownerField: string,
  nameOf: (data: Record<string, unknown>) => string
): Map<string, LatestItem> {
  const result = new Map<string, LatestItem>();
  for (const d of docs) {
    const data = d.data();
    const ownerId = data[ownerField];
    if (typeof ownerId !== 'string' || !ownerId) continue;
    const createdAt = toDate(data.createdAt) || toDate(data.updatedAt);
    const prev = result.get(ownerId) || { count: 0, lastAt: null, lastName: null };
    const isNewest = !prev.lastAt || (createdAt !== null && createdAt > prev.lastAt);
    result.set(ownerId, {
      count: prev.count + 1,
      lastAt: isNewest ? createdAt : prev.lastAt,
      lastName: isNewest ? nameOf(data) : prev.lastName,
    });
  }
  return result;
}

/**
 * Lê todos os usuários e calcula uso de personagens/campanhas. Faz leitura
 * completa das coleções: suficiente enquanto a base for pequena (ver
 * ai/refactoring-plan.md, Fase 5, sobre paginação no servidor).
 */
export async function getUserStats(defaults: AdminSystemLimits): Promise<AdminUserStats[]> {
  const [usersSnap, charactersSnap, campaignsSnap, userLimitsSnap, adminsSnap] =
    await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'characters')),
      getDocs(collection(db, 'campaigns')),
      getDocs(collection(db, 'userLimits')),
      getDocs(collection(db, 'admins')),
    ]);

  const adminIds = new Set(adminsSnap.docs.map((d) => d.id));
  const characters = tallyByOwner(
    charactersSnap.docs,
    'userId',
    (data) => (data.nome as string) || (data.name as string) || 'Personagem'
  );
  const campaigns = tallyByOwner(
    campaignsSnap.docs,
    'gmId',
    (data) => (data.name as string) || 'Campanha'
  );
  const limitsByUser = new Map(
    userLimitsSnap.docs.map((d) => [
      d.id,
      d.data() as { characterLimit: number; campaignLimit: number },
    ])
  );

  return usersSnap.docs.map((userDoc) => {
    const id = userDoc.id;
    const data = userDoc.data();
    const limits = limitsByUser.get(id);
    const chars = characters.get(id);
    const camps = campaigns.get(id);
    const updatedAt = toDate(data.updatedAt);

    return {
      id,
      email: data.email || '',
      displayName: data.displayName || 'Usuário',
      characterCount: chars?.count || 0,
      campaignCount: camps?.count || 0,
      characterLimit: limits?.characterLimit ?? defaults.defaultCharacterLimit,
      campaignLimit: limits?.campaignLimit ?? defaults.defaultCampaignLimit,
      isActive: data.isActive !== false,
      role: adminIds.has(id) ? 'admin' : 'user',
      createdAt: toDate(data.createdAt),
      updatedAt,
      lastLoginAt: toDate(data.lastLoginAt) || updatedAt,
      lastCampaignAt: camps?.lastAt || null,
      lastCharacterAt: chars?.lastAt || null,
      lastCampaignName: camps?.lastName || null,
      lastCharacterName: chars?.lastName || null,
    };
  });
}

export async function resetUserPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
  await logAdminAction('reset-password', { email });
}

export async function setUserActive(userId: string, isActive: boolean): Promise<void> {
  await updateDoc(doc(db, 'users', userId), { isActive, updatedAt: new Date() });
  await logAdminAction(isActive ? 'reactivate-user' : 'deactivate-user', {
    targetUserId: userId,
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

  const result = { characters: charactersSnap.size, campaigns: campaignsSnap.size };
  await logAdminAction('purge-content', { targetUserId: userId, ...result });
  return result;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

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
    await logAdminAction('create-admin', { targetUserId: user.uid, email: adminData.email });
  } finally {
    if (secondaryApp) {
      await deleteApp(secondaryApp);
    }
  }
}
