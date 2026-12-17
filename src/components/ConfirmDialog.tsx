import { useEffect, useId, useRef } from 'react';

export type ConfirmOptions = {
  title: string;
  description: string;
  confirmLabel: string;
  /** `danger` for actions that lose something; the confirm button turns red. */
  tone?: 'danger' | 'default';
};

type ConfirmDialogProps = ConfirmOptions & {
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Asks before an action that takes something away. Esc and the backdrop
 * cancel; focus starts on "Cancelar" and returns to where it was.
 */
export default function ConfirmDialog({
  title,
  description,
  confirmLabel,
  tone = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCancel();
      }
      // Keep Tab inside the two buttons.
      if (event.key === 'Tab' && dialogRef.current) {
        const buttons = dialogRef.current.querySelectorAll<HTMLButtonElement>('button');
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0D0B14]/85 p-4 sm:items-center"
      onClick={onCancel}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-lilac/20 bg-[#110E1B] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.6)] sm:p-6"
      >
        <h2 id={titleId} className="playfair-display text-xl font-bold text-soft-white">
          {title}
        </h2>
        <p id={descriptionId} className="inter mt-2 text-sm leading-relaxed text-gray-300">
          {description}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="inter min-h-11 rounded-lg border border-lilac/30 bg-[#1A1625] px-4 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inter min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors ${
              tone === 'danger'
                ? 'bg-red-700 text-white hover:bg-red-600'
                : 'bg-gold text-deep-purple hover:bg-lilac'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
