import { FiAlertTriangle, FiCheck, FiLoader, FiRefreshCw } from 'react-icons/fi';
import type { AutoSaveStatus } from '../../hooks/useAutoSave';

type SaveIndicatorProps = {
  status: AutoSaveStatus;
  lastSavedAt: Date | null;
  onRetry: () => void;
};

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Tells the owner whether what is on screen is stored, and offers a retry. */
export default function SaveIndicator({ status, lastSavedAt, onRetry }: SaveIndicatorProps) {
  if (status === 'error') {
    return (
      <div role="alert" className="inter inline-flex items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-red-300">
          <FiAlertTriangle size={16} aria-hidden />
          Não salvo
        </span>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-red-500/40 bg-[#1A1625] px-3 font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold"
        >
          <FiRefreshCw size={14} aria-hidden />
          Tentar de novo
        </button>
      </div>
    );
  }

  const busy = status === 'saving' || status === 'pending';
  return (
    <p
      role="status"
      aria-live="polite"
      className="inter inline-flex min-h-11 items-center gap-1.5 text-sm text-gray-300"
    >
      {busy ? (
        <>
          <FiLoader className="animate-spin text-lilac" size={16} aria-hidden />
          Salvando…
        </>
      ) : lastSavedAt ? (
        <>
          <FiCheck className="text-green-400" size={16} aria-hidden />
          Salvo às {timeFormat.format(lastSavedAt)}
        </>
      ) : (
        <>
          <FiCheck className="text-lilac" size={16} aria-hidden />
          Salvamento automático
        </>
      )}
    </p>
  );
}
