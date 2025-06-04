import { FiUserMinus } from 'react-icons/fi';
import Button from '../ui/Button';
import type { Character } from '../../types';

interface RemoveCharacterModalProps {
  isOpen: boolean;
  isMobile: boolean;
  character: Character | null;
  onClose: () => void;
  onConfirm: () => void;
}

export default function RemoveCharacterModal({
  isOpen,
  isMobile,
  character,
  onClose,
  onConfirm
}: RemoveCharacterModalProps) {
  if (!isOpen || !character) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-etmos-dark rounded-xl p-4 md:p-8 w-full max-w-md shadow-lg border-2 border-red-500">
        <div className="text-center mb-6">
          <FiUserMinus className="text-red-400 mx-auto mb-4" size={48} />
          <h3 className="text-lg md:text-xl font-bold text-red-400 mb-2">Remover Personagem</h3>
          <p className="text-gray-200 text-sm md:text-base">
            Tem certeza que deseja remover <span className="text-etmos-gold font-bold">{character.nome}</span> desta campanha?
          </p>
          <p className="text-xs md:text-sm text-gray-400 mt-2">
            O personagem será desvinculado da campanha, mas não será deletado.
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row justify-end gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            fullWidth={isMobile}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            fullWidth={isMobile}
          >
            Remover
          </Button>
        </div>
      </div>
    </div>
  );
} 