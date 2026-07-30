import { AdminActionButton } from './ui';

type ConfirmActionModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'danger' | 'warning' | 'default';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmActionModal({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmActionModalProps) {
  if (!open) return null;

  const confirmVariant = tone === 'danger' ? 'danger' : tone === 'warning' ? 'primary' : 'primary';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0D0B14]/90 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        className="w-full max-w-md rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
      >
        <h3 id="confirm-action-title" className="playfair-display text-xl font-bold text-gold">
          {title}
        </h3>
        <p className="inter mt-3 text-sm leading-relaxed text-gray-300">{description}</p>

        <div className="mt-6 flex justify-end gap-3">
          <AdminActionButton variant="ghost" onClick={onCancel} disabled={loading}>
            Cancelar
          </AdminActionButton>
          <AdminActionButton
            variant={confirmVariant}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processando...' : confirmLabel}
          </AdminActionButton>
        </div>
      </div>
    </div>
  );
}
