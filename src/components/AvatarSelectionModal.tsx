import React from 'react';
import { FiX } from 'react-icons/fi';

const AVATAR_OPTIONS = [
  'curupira',
  'iara',
  'lobisomem',
  'bruxa',
  'saci',
  'boitata',
  'caipora',
  'cuca',
  'mapinguari'
] as const;

type AvatarOption = typeof AVATAR_OPTIONS[number];

interface AvatarSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatar: string) => void;
  currentAvatar?: string;
}

export function AvatarSelectionModal({
  isOpen,
  onClose,
  onSelect,
  currentAvatar
}: AvatarSelectionModalProps) {
  if (!isOpen) return null;

  const handleSelect = (avatar: AvatarOption) => {
    onSelect(`/img/${avatar}.png`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-etmos-dark rounded-xl p-6 w-full max-w-md shadow-lg border-2 border-etmos-gold">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-etmos-gold font-cinzel">Selecione seu Avatar</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-etmos-gold transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {AVATAR_OPTIONS.map((avatar) => {
            const isSelected = currentAvatar === `/img/${avatar}.png`;
            return (
              <button
                key={avatar}
                onClick={() => handleSelect(avatar)}
                className={`
                  relative aspect-square rounded-lg overflow-hidden border-2 transition-all
                  ${isSelected 
                    ? 'border-etmos-gold scale-105' 
                    : 'border-transparent hover:border-etmos-gold/50 hover:scale-105'
                  }
                `}
              >
                <img
                  src={`/img/${avatar}.png`}
                  alt={avatar}
                  className="w-full h-full object-cover"
                />
                {isSelected && (
                  <div className="absolute inset-0 bg-etmos-gold/20 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-etmos-gold flex items-center justify-center">
                      <FiX className="text-etmos-dark" size={16} />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
} 