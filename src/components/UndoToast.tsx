import { useEffect, useRef } from 'react';

type UndoToastProps = {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  /** How long the offer stays, in ms. */
  duration?: number;
};

/** "Removido · Desfazer" after an action that is cheap to reverse. */
export default function UndoToast({ message, onUndo, onDismiss, duration = 6000 }: UndoToastProps) {
  // The offer runs out once per toast; remount (new key) to restart it.
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[80] flex justify-center">
      <div
        role="status"
        className="pointer-events-auto inter flex items-center gap-3 rounded-xl border border-lilac/25 bg-[#1A1625] py-1 pl-4 pr-1 text-sm text-soft-white shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
      >
        <span>{message}</span>
        <button
          type="button"
          onClick={onUndo}
          className="min-h-11 rounded-lg px-3 font-semibold text-gold transition-colors hover:bg-[#110E1B]"
        >
          Desfazer
        </button>
      </div>
    </div>
  );
}
