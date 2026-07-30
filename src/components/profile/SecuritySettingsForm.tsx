import { useState, type FormEvent } from 'react';
import { FiLock, FiSave } from 'react-icons/fi';
import { FirebaseError } from 'firebase/app';
import { useAuth } from '../../contexts/AuthContext';
import { isRequiresRecentLogin } from '../../hooks/useReauthentication';
import {
  profileCardClass,
  profileInputClass,
  profileLabelClass,
  profilePrimaryBtnClass,
  profileTitleClass,
} from './profileClasses';

function mapAuthError(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Senha atual incorreta.';
      case 'auth/weak-password':
        return 'Senha muito fraca. Use pelo menos 6 caracteres.';
      case 'auth/too-many-requests':
        return 'Muitas tentativas. Aguarde e tente novamente.';
      case 'auth/requires-recent-login':
        return 'Sessão expirada. Confirme a senha atual e tente de novo.';
      default:
        return err.message;
    }
  }
  return err instanceof Error ? err.message : 'Falha ao alterar senha.';
}

export default function SecuritySettingsForm() {
  const { updatePassword, reauthenticate } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const passwordsMatch = newPassword === confirmPassword;
  const passwordTooShort = newPassword.length > 0 && newPassword.length < 6;
  const canSubmit =
    newPassword.length >= 6 && passwordsMatch && currentPassword.length > 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!passwordsMatch) {
      setError('As senhas não coincidem.');
      return;
    }
    if (newPassword.length < 6) {
      setError('A nova senha precisa ter no mínimo 6 caracteres.');
      return;
    }
    if (!currentPassword.trim()) {
      setError('Informe sua senha atual.');
      return;
    }

    setLoading(true);
    try {
      // Reauth first — prevents auth/requires-recent-login on updatePassword
      await reauthenticate(currentPassword);
      await updatePassword(newPassword);
      setMessage('Senha alterada com sucesso!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      if (isRequiresRecentLogin(err)) {
        setError(
          'Sessão ainda inválida para esta ação. Verifique a senha atual e tente novamente.'
        );
      } else {
        setError(mapAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={profileCardClass}>
      <h2 className={`${profileTitleClass} mb-5 border-b border-lilac/15 pb-3`}>
        Segurança
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="profile-current-password" className={profileLabelClass}>
            <span className="inline-flex items-center gap-2">
              <FiLock /> Senha atual
            </span>
          </label>
          <input
            id="profile-current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              setError('');
              setMessage('');
            }}
            placeholder="Confirme sua identidade"
            className={profileInputClass}
            disabled={loading}
            autoComplete="current-password"
            required
          />
        </div>

        <div>
          <label htmlFor="profile-new-password" className={profileLabelClass}>
            <span className="inline-flex items-center gap-2">
              <FiLock /> Nova senha
            </span>
          </label>
          <input
            id="profile-new-password"
            type="password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setError('');
              setMessage('');
            }}
            placeholder="Mínimo 6 caracteres"
            className={profileInputClass}
            disabled={loading}
            autoComplete="new-password"
            minLength={6}
            required
          />
          {passwordTooShort ? (
            <p className="inter mt-1 text-sm text-red-300">Mínimo de 6 caracteres.</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profile-confirm-password" className={profileLabelClass}>
            <span className="inline-flex items-center gap-2">
              <FiLock /> Confirmar nova senha
            </span>
          </label>
          <input
            id="profile-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError('');
              setMessage('');
            }}
            placeholder="Repita a nova senha"
            className={profileInputClass}
            disabled={loading}
            autoComplete="new-password"
            required
          />
          {confirmPassword && !passwordsMatch ? (
            <p className="inter mt-1 text-sm text-red-300">As senhas não coincidem.</p>
          ) : null}
        </div>

        {message ? (
          <p
            className="inter rounded-lg border border-green-500/40 bg-[#1A1625] px-3 py-2 text-sm text-green-300"
            role="status"
          >
            {message}
          </p>
        ) : null}
        {error ? (
          <p
            className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || !canSubmit}
          className={profilePrimaryBtnClass}
        >
          <FiSave />
          {loading ? 'Alterando...' : 'Alterar senha'}
        </button>
      </form>
    </section>
  );
}
