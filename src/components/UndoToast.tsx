import { useEffect, useRef } from 'react';

type UndoToastProps = {
  message: string;
  /** Without it the toast is a plain notice. */
  onUndo?: () => void;
  onDismiss: () => void;
  /** How long the offer stays, in ms. */
  duration?: number;
  /** Lifts the toast above fixed bars (e.g. the phone tab bar). */
  bottomClass?: string;
};

/** "Removido · Desfazer" after an action that is cheap to reverse, or a short notice. */
export default function UndoToast({
  message,
  onUndo,
  onDismiss,
  duration = 6000,
  bottomClass = 'bottom-3',
}: UndoToastProps) {
  // The offer runs out once per toast; remount (new key) to restart it.
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <div className={`pointer-events-none fixed inset-x-3 ${bottomClass} z-[80] flex justify-center`}>
      <div
        role="status"
        className={`pointer-events-auto inter flex min-h-11 items-center gap-3 rounded-xl border border-lilac/25 bg-[#1A1625] py-1 pl-4 text-sm text-soft-white shadow-[0_12px_32px_rgba(0,0,0,0.55)] ${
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
            Desfazer
          </button>
        ) : null}
      </div>
    </div>
  );
}
