import { useState, useCallback } from 'react';
import { FirebaseError } from 'firebase/app';
import { useAuth } from '../contexts/AuthContext';

export function isRequiresRecentLogin(error: unknown): boolean {
  return error instanceof FirebaseError && error.code === 'auth/requires-recent-login';
}

export function useReauthentication() {
  const { reauthenticate } = useAuth();
  const [needsReauth, setNeedsReauth] = useState(false);
  const [reauthError, setReauthError] = useState('');
  const [reauthLoading, setReauthLoading] = useState(false);

  const clearReauth = useCallback(() => {
    setNeedsReauth(false);
    setReauthError('');
  }, []);

  const requestReauth = useCallback(() => {
    setNeedsReauth(true);
    setReauthError('');
  }, []);

  const confirmReauth = useCallback(
    async (password: string) => {
      if (!password.trim()) {
        setReauthError('Informe sua senha atual.');
        return false;
      }
      setReauthLoading(true);
      setReauthError('');
      try {
        await reauthenticate(password);
        setNeedsReauth(false);
        return true;
      } catch (err) {
        const message =
          err instanceof FirebaseError
            ? err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
              ? 'Senha atual incorreta.'
              : err.message
            : 'Falha na reautenticação.';
        setReauthError(message);
        return false;
      } finally {
        setReauthLoading(false);
      }
    },
    [reauthenticate]
  );

  return {
    needsReauth,
    reauthError,
    reauthLoading,
    requestReauth,
    confirmReauth,
    clearReauth,
  };
}
