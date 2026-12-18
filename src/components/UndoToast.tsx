import { useEffect, useRef } from 'react';
import FloatingStack from './FloatingStack';

type UndoToastProps = {
  message: string;
  /** Without it the toast is a plain notice. */
  onUndo?: () => void;
  /** The action's label; "Desfazer" unless the toast offers something else (e.g. "Tentar de novo"). */
  actionLabel?: string;
  onDismiss: () => void;
  /** How long the offer stays, in ms. */
  duration?: number;
};

/** "Removido · Desfazer" after an action that is cheap to reverse, or a short notice. */
export default function UndoToast({
  message,
  onUndo,
  actionLabel = 'Desfazer',
  onDismiss,
  duration = 6000,
}: UndoToastProps) {
  // The offer runs out once per toast; remount (new key) to restart it.
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <FloatingStack order="bottom">
      <div
        role="status"
        className={`pointer-events-auto inter flex min-h-11 items-center justify-between gap-3 rounded-xl border border-lilac/25 bg-[#1A1625] py-1 pl-4 text-sm text-soft-white shadow-[0_12px_32px_rgba(0,0,0,0.55)] ${
          onUndo ? 'pr-1' : 'pr-4'
        }`}
      >
        <span>{message}</span>
        {onUndo ? (
          <button
            type="button"
            onClick={onUndo}
            className="min-h-11 rounded-lg px-3 font-semibold text-gold transition-colors hover:bg-[#110E1B]"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </FloatingStack>
  );
}
