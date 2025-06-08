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
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-[#1A1625] rounded-xl p-6 w-full max-w-md shadow-lg border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gold playfair-display">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-white/10">
            <FiX size={20} />
          </button>
        </header>
        <div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal; 