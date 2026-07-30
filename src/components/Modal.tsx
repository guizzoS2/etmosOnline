import React from 'react';
import { FiX } from 'react-icons/fi';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <h2 className="playfair-display text-xl font-bold text-gold sm:text-2xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-gray-300 transition-colors hover:border-gold hover:text-gold"
            aria-label="Fechar"
          >
            <FiX size={18} />
          </button>
        </header>
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
