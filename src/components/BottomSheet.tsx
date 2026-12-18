import { useEffect, useRef, type ReactNode } from 'react';
import { FiX } from 'react-icons/fi';

type BottomSheetProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** A modal panel that rises from the bottom of a phone screen. Esc and the backdrop close it. */
export default function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab' || !panelRef.current) return;
      // Keep Tab inside the sheet.
      const items = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select, input, [href], [tabindex]:not([tabindex="-1"])'
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnTo?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex items-end">
      <button
        type="button"
        aria-label="Fechar"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative w-full rounded-t-2xl border-t border-lilac/25 bg-[#110E1B] pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_32px_rgba(0,0,0,0.5)] focus:outline-none"
      >
        <div className="flex items-center justify-between pl-4 pr-1 pt-1">
          <h2 className="inter text-sm font-semibold text-soft-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Fechar ${title.toLowerCase()}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-300 hover:text-gold"
          >
            <FiX size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
