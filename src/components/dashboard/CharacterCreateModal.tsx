import { useEffect, useState, type FormEvent } from 'react';
import { FiUser, FiX } from 'react-icons/fi';

type CharacterCreateModalProps = {
  open: boolean;
  onClose: () => void;
  characterCount: number;
  characterLimit: number;
  onCreate: (name: string) => Promise<void>;
};

const inputClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-4 py-2.5 text-sm text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:cursor-not-allowed disabled:opacity-50';

export default function CharacterCreateModal({
  open,
  onClose,
  characterCount,
  characterLimit,
  onCreate,
}: CharacterCreateModalProps) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const atLimit = characterCount >= characterLimit;

  useEffect(() => {
    if (!open) return;
    setName('');
    setSubmitting(false);
    setError('');
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (atLimit || submitting || !name.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await onCreate(name.trim());
    } catch {
      setError('Não foi possível criar o personagem. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="character-create-title"
        className="w-full max-w-md rounded-2xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-lilac/30 bg-[#1A1625] text-lilac">
              <FiUser size={18} aria-hidden />
            </span>
            <div>
              <h2
                id="character-create-title"
                className="playfair-display text-xl font-bold text-gold sm:text-2xl"
              >
                Criar Personagem
              </h2>
              <p className="inter mt-1 text-sm text-gray-300">
                Defina o nome e abra a ficha para forjar o restante
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-gray-300 transition-colors hover:border-gold hover:text-gold"
            aria-label="Fechar"
          >
            <FiX size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          {atLimit ? (
            <p
              className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300"
              role="status"
            >
              Limite atingido: {characterCount}/{characterLimit} personagens. Remova um personagem
              para liberar um slot.
            </p>
          ) : (
            <p className="inter text-xs text-lilac">
              Uso da cota: {characterCount}/{characterLimit}
            </p>
          )}

          <div>
            <label
              htmlFor="character-create-name"
              className="inter mb-2 block text-sm font-semibold text-lilac"
            >
              Nome do Personagem
            </label>
            <input
              id="character-create-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="Kal-El"
              required
              disabled={atLimit || submitting}
              autoFocus
            />
          </div>

          {error ? <p className="inter text-sm text-red-300">{error}</p> : null}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inter rounded-lg border border-lilac/40 bg-[#1A1625] px-4 py-2 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={atLimit || submitting || !name.trim()}
              className="inter rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-deep-purple transition-colors hover:bg-lilac disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500"
            >
              {submitting ? 'Criando...' : 'Criar Personagem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
