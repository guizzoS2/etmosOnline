import { FiCheck, FiX } from 'react-icons/fi';

const AVATAR_OPTIONS = [
  'curupira',
  'iara',
  'lobisomem',
  'bruxa',
  'saci',
  'boitata',
  'caipora',
  'cuca',
  'mapinguari',
] as const;

type AvatarOption = (typeof AVATAR_OPTIONS)[number];

type AvatarSelectionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatar: string) => void;
  currentAvatar?: string;
};

export function AvatarSelectionModal({
  isOpen,
  onClose,
  onSelect,
  currentAvatar,
}: AvatarSelectionModalProps) {
  if (!isOpen) return null;

  const handleSelect = (avatar: AvatarOption) => {
    onSelect(`/img/avatar/${avatar}.png`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-modal-title"
        className="w-full max-w-md rounded-2xl border border-gold/20 bg-[#110E1B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3
            id="avatar-modal-title"
            className="playfair-display text-xl font-bold text-gold"
          >
            Selecione seu Avatar
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-gray-300 transition-colors hover:border-gold hover:text-gold"
            aria-label="Fechar"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {AVATAR_OPTIONS.map((avatar) => {
            const path = `/img/avatar/${avatar}.png`;
            const isSelected = currentAvatar === path;
            return (
              <button
                key={avatar}
                type="button"
                onClick={() => handleSelect(avatar)}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 transition-colors ${
                  isSelected
                    ? 'border-gold'
                    : 'border-lilac/20 hover:border-gold/50'
                }`}
              >
                <img
                  src={path}
                  alt={avatar}
                  className="h-full w-full object-cover"
                />
                {isSelected ? (
                  <span className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full border border-gold/40 bg-gold text-deep-purple">
                    <FiCheck size={14} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
