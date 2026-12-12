import { useCallback, useEffect, useState } from 'react';
import {
  getSystemLimits,
  getUserStats,
  getWhitelist,
} from '../../services/firestore/adminService';
import {
  DEFAULT_SYSTEM_LIMITS,
  type AdminSystemLimits,
  type AdminUserStats,
  type AdminWhitelistEntry,
} from './types';

export function useAdminData(enabled: boolean) {
  const [whitelist, setWhitelist] = useState<AdminWhitelistEntry[]>([]);
  const [userStats, setUserStats] = useState<AdminUserStats[]>([]);
  const [systemLimits, setSystemLimits] = useState<AdminSystemLimits>(DEFAULT_SYSTEM_LIMITS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError('');
    try {
      const limits = await getSystemLimits();
      const [entries, stats] = await Promise.all([getWhitelist(), getUserStats(limits)]);
      setSystemLimits(limits);
      setWhitelist(entries);
      setUserStats(stats);
    } catch (err) {
      console.error(err);
      setError('Erro ao carregar dados do painel.');
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    whitelist,
    setWhitelist,
    userStats,
    systemLimits,
    setSystemLimits,
    loading,
    error,
    setError,
    refresh,
  };
}
