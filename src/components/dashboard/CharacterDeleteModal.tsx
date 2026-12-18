import { FiAlertTriangle, FiX } from 'react-icons/fi';

type CharacterDeleteModalProps = {
  open: boolean;
  characterName: string;
  loading?: boolean;
  /** Why the last attempt failed and what to do. */
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function CharacterDeleteModal({
  open,
  characterName,
  loading = false,
  error,
  onClose,
  onConfirm,
}: CharacterDeleteModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="character-delete-title"
        className="w-full max-w-md rounded-2xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-500/40 bg-[#1A1625] text-red-300">
              <FiAlertTriangle size={18} aria-hidden />
            </span>
            <div>
              <h2
                id="character-delete-title"
                className="playfair-display text-xl font-bold text-gold sm:text-2xl"
              >
                Confirmar Exclusão
              </h2>
              <p className="inter mt-1 text-sm text-gray-300">
                Esta ação é permanente e não pode ser desfeita
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-gray-300 transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
            aria-label="Fechar"
          >
            <FiX size={18} />
          </button>
        </header>

        <p className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-3 text-sm leading-relaxed text-gray-300">
          Tem certeza que deseja deletar o personagem{' '}
          <strong className="text-gold">{characterName}</strong>?
        </p>

        {error ? (
          <p role="alert" className="inter mt-3 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inter rounded-lg border border-lilac/40 bg-[#1A1625] px-4 py-2 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inter rounded-lg border border-red-500/40 bg-red-700 px-4 py-2 text-sm font-semibold text-soft-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500"
          >
            {loading ? 'Deletando...' : 'Deletar Personagem'}
          </button>
        </div>
      </div>
    </div>
  );
}
