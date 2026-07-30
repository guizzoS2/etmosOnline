import { useEffect, useState, type FormEvent } from 'react';
import { FiMail, FiSave, FiUser } from 'react-icons/fi';
import {
  profileCardClass,
  profileInputClass,
  profileLabelClass,
  profilePrimaryBtnClass,
  profileTitleClass,
} from './profileClasses';

type EditProfileFormProps = {
  initialDisplayName: string;
  email: string;
  onSubmit: (displayName: string) => Promise<void>;
};

export default function EditProfileForm({
  initialDisplayName,
  email,
  onSubmit,
}: EditProfileFormProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setDisplayName(initialDisplayName);
  }, [initialDisplayName]);

  const unchanged = displayName.trim() === (initialDisplayName || '').trim();
  const tooShort = displayName.trim().length > 0 && displayName.trim().length < 2;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (unchanged || tooShort || !displayName.trim()) return;

    setLoading(true);
    setError('');
    setMessage('');
    try {
      await onSubmit(displayName.trim());
      setMessage('Apelido atualizado com sucesso!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={profileCardClass}>
      <h2 className={`${profileTitleClass} mb-5 border-b border-lilac/15 pb-3`}>
        Dados do perfil
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="profile-display-name" className={profileLabelClass}>
            <span className="inline-flex items-center gap-2">
              <FiUser /> Apelido
            </span>
          </label>
          <input
            id="profile-display-name"
            type="text"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setMessage('');
              setError('');
            }}
            placeholder="Como você quer ser chamado"
            className={profileInputClass}
            disabled={loading}
            minLength={2}
            required
          />
          {tooShort ? (
            <p className="inter mt-1 text-sm text-red-300">Mínimo de 2 caracteres.</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profile-email" className={profileLabelClass}>
            <span className="inline-flex items-center gap-2">
              <FiMail /> E-mail
            </span>
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            disabled
            className={profileInputClass}
            readOnly
          />
          <p className="inter mt-1 text-xs text-gray-500">E-mail não pode ser alterado aqui.</p>
        </div>

        {message ? (
          <p className="inter rounded-lg border border-green-500/40 bg-[#1A1625] px-3 py-2 text-sm text-green-300" role="status">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || unchanged || tooShort || !displayName.trim()}
          className={profilePrimaryBtnClass}
        >
          <FiSave />
          {loading ? 'Salvando...' : 'Salvar apelido'}
        </button>
      </form>
    </section>
  );
}
