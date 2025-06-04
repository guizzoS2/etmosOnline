import { Link } from 'react-router-dom';
import { FiUser, FiPlus } from 'react-icons/fi';
import Button from '../ui/Button';
import type { Character } from '../../types';

interface CharacterSelectionModalProps {
  isOpen: boolean;
  isMobile: boolean;
  availableCharacters: Character[];
  onClose: () => void;
  onAssignCharacter: (characterId: string) => void;
}

export default function CharacterSelectionModal({
  isOpen,
  isMobile,
  availableCharacters,
  onClose,
  onAssignCharacter
}: CharacterSelectionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-etmos-dark rounded-xl p-4 md:p-8 w-full max-w-md shadow-lg border-2 border-etmos-gold max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg md:text-xl font-bold text-etmos-gold mb-4">Adicionar Personagem</h3>
        
        {availableCharacters.length > 0 ? (
          <div className="space-y-3 mb-6">
            <p className="text-gray-200 text-sm">
              Escolha um personagem para adicionar a esta campanha:
            </p>
            {availableCharacters.map((character) => (
              <Button
                key={character.id}
                variant="secondary"
                onClick={() => onAssignCharacter(character.id!)}
                className="w-full text-left justify-start p-4 h-auto"
                fullWidth
              >
                <div className="flex items-center gap-3 w-full">
                  <FiUser className="text-etmos-gold" size={16} />
                  <div className="flex-1">
                    <div className="text-etmos-gold font-bold">{character.nome}</div>
                    <div className="text-sm text-gray-300">Nível {character.nivel} • {character.anoEscolar}º Ano</div>
                  </div>
                  <FiPlus className="text-green-400" size={16} />
                </div>
              </Button>
            ))}
          </div>
        ) : (
          <div className="mb-6 text-center">
            <div className="bg-etmos-purple/60 rounded-lg p-4 md:p-6 border border-etmos-gold/40 mb-4">
              <FiUser className="text-gray-400 mx-auto mb-3" size={32} />
              <p className="text-gray-200 mb-4">Você não tem personagens disponíveis</p>
              <p className="text-sm text-gray-400">Crie um novo personagem para participar da campanha</p>
            </div>
            <Link 
              to="/characters/new"
              onClick={onClose}
            >
              <Button
                variant="primary"
                icon={<FiPlus size={16} />}
                fullWidth={isMobile}
              >
                Criar Novo Personagem
              </Button>
            </Link>
          </div>
        )}
        
        <div className="flex justify-end">
          <Button
            variant="ghost"
            onClick={onClose}
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
} 