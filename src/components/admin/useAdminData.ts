import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import {
  DEFAULT_SYSTEM_LIMITS,
  type AdminSystemLimits,
  type AdminUserStats,
  type AdminWhitelistEntry,
} from './types';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export function useAdminData(enabled: boolean) {
  const [whitelist, setWhitelist] = useState<AdminWhitelistEntry[]>([]);
  const [userStats, setUserStats] = useState<AdminUserStats[]>([]);
  const [systemLimits, setSystemLimits] = useState<AdminSystemLimits>(DEFAULT_SYSTEM_LIMITS);
  const [adminIds, setAdminIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSystemLimits = useCallback(async (): Promise<AdminSystemLimits> => {
    const limitsDoc = await getDoc(doc(db, 'systemConfig', 'limits'));
    const limits = limitsDoc.exists()
      ? (limitsDoc.data() as AdminSystemLimits)
      : DEFAULT_SYSTEM_LIMITS;
    setSystemLimits(limits);
    return limits;
  }, []);

  const loadWhitelist = useCallback(async () => {
    const snapshot = await getDocs(query(collection(db, 'whitelist')));
    const entries = snapshot.docs.map(
      (d) =>
        ({
          id: d.id,
          ...d.data(),
          addedAt: toDate(d.data().addedAt) || new Date(),
        }) as AdminWhitelistEntry
    );
    setWhitelist(entries);
  }, []);

  const loadUserStats = useCallback(async (defaults: AdminSystemLimits) => {
    const [
      usersSnapshot,
      charactersSnapshot,
      campaignsSnapshot,
      userLimitsSnapshot,
      adminsSnapshot,
    ] = await Promise.all([
      getDocs(query(collection(db, 'users'), where('email', '!=', 'admin@etmos.com'))),
      getDocs(collection(db, 'characters')),
      getDocs(collection(db, 'campaigns')),
      getDocs(collection(db, 'userLimits')),
      getDocs(collection(db, 'admins')),
    ]);

    const adminIdSet = new Set(adminsSnapshot.docs.map((d) => d.id));
    setAdminIds(adminIdSet);

    const charactersByUser = new Map<
      string,
      { count: number; lastAt: Date | null; lastName: string | null }
    >();
    charactersSnapshot.forEach((d) => {
      const data = d.data();
      const userId = data.userId as string | undefined;
      if (!userId) return;
      const createdAt = toDate(data.createdAt) || toDate(data.updatedAt);
      const prev = charactersByUser.get(userId) || {
        count: 0,
        lastAt: null,
        lastName: null,
      };
      const next = {
        count: prev.count + 1,
        lastAt: prev.lastAt,
        lastName: prev.lastName,
      };
      if (!prev.lastAt || (createdAt && createdAt > prev.lastAt)) {
        next.lastAt = createdAt;
        next.lastName = (data.nome as string) || (data.name as string) || 'Personagem';
      }
      charactersByUser.set(userId, next);
    });

    const campaignsByUser = new Map<
      string,
      { count: number; lastAt: Date | null; lastName: string | null }
    >();
    campaignsSnapshot.forEach((d) => {
      const data = d.data();
      const gmId = data.gmId as string | undefined;
      if (!gmId) return;
      const createdAt = toDate(data.createdAt) || toDate(data.updatedAt);
      const prev = campaignsByUser.get(gmId) || {
        count: 0,
        lastAt: null,
        lastName: null,
      };
      const next = {
        count: prev.count + 1,
        lastAt: prev.lastAt,
        lastName: prev.lastName,
      };
      if (!prev.lastAt || (createdAt && createdAt > prev.lastAt)) {
        next.lastAt = createdAt;
        next.lastName = (data.name as string) || 'Campanha';
      }
      campaignsByUser.set(gmId, next);
    });

    const userLimitsMap = new Map<string, { characterLimit: number; campaignLimit: number }>();
    userLimitsSnapshot.forEach((d) => {
      userLimitsMap.set(d.id, d.data() as { characterLimit: number; campaignLimit: number });
    });

    const stats: AdminUserStats[] = usersSnapshot.docs.map((userDoc) => {
      const userId = userDoc.id;
      const userData = userDoc.data();
      const limits = userLimitsMap.get(userId) || {
        characterLimit: defaults.defaultCharacterLimit,
        campaignLimit: defaults.defaultCampaignLimit,
      };
      const chars = charactersByUser.get(userId);
      const camps = campaignsByUser.get(userId);
      const updatedAt = toDate(userData.updatedAt);
      const lastLoginAt = toDate(userData.lastLoginAt) || updatedAt;

      return {
        id: userId,
        email: userData.email || '',
        displayName: userData.displayName || 'Usuário',
        characterCount: chars?.count || 0,
        campaignCount: camps?.count || 0,
        characterLimit: limits.characterLimit,
        campaignLimit: limits.campaignLimit,
        isActive: userData.isActive !== false,
        role: adminIdSet.has(userId) ? 'admin' : 'user',
        createdAt: toDate(userData.createdAt),
        updatedAt,
        lastLoginAt,
        lastCampaignAt: camps?.lastAt || null,
        lastCharacterAt: chars?.lastAt || null,
        lastCampaignName: camps?.lastName || null,
        lastCharacterName: chars?.lastName || null,
      };
    });

    setUserStats(stats);
  }, []);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError('');
    try {
      const limits = await loadSystemLimits();
      await Promise.all([loadWhitelist(), loadUserStats(limits)]);
    } catch (err) {
      console.error(err);
      setError('Erro ao carregar dados do painel.');
    } finally {
      setLoading(false);
    }
  }, [enabled, loadSystemLimits, loadWhitelist, loadUserStats]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    whitelist,
    setWhitelist,
    userStats,
    setUserStats,
    systemLimits,
    setSystemLimits,
    adminIds,
    loading,
    error,
    setError,
    refresh,
    loadWhitelist,
  };
}
