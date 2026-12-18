import React, { useEffect, useId, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { trapTab } from '../lib/focusTrap';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/** A centered dialog: Esc and a click outside close it, Tab stays inside, focus goes back after. */
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    // A field with autoFocus already took focus; otherwise start on the dialog itself
    // (no keyboard popping up on a phone before the person chooses).
    if (panel && !panel.contains(document.activeElement)) panel.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
      } else if (panel) {
        trapTab(e, panel);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-safe fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <h2
            id={titleId}
            className="playfair-display text-xl font-bold text-soft-white sm:text-2xl"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-[#1A1625] hover:text-soft-white"
            aria-label="Fechar"
          >
            <FiX size={18} aria-hidden />
          </button>
        </header>
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
