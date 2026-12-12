import { FiPlus } from 'react-icons/fi';
import type { Character } from '../../../types';
import {
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTitleClass,
} from '../campaignClasses';

type AddNpcModalProps = {
  /** The GM's characters that can become NPCs here. */
  availableCharacters: Character[];
  onAdd: (characterId: string) => void;
  onCreateNew: () => void;
  onClose: () => void;
};

/** Turns one of the GM's existing characters into an NPC of this campaign. */
export default function AddNpcModal({
  availableCharacters,
  onAdd,
  onCreateNew,
  onClose,
}: AddNpcModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className={`${campaignTitleClass} mb-4`}>Adicionar Personagem como NPC</h3>
        <p className="inter mb-6 text-sm text-gray-300">
          Selecione um dos seus personagens existentes para adicionar como NPC nesta campanha.
        </p>

        {availableCharacters.length === 0 ? (
          <div className="py-6 text-center">
            <p className="inter mb-4 text-gray-400">
              Você não tem personagens disponíveis para usar como NPCs.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className={`${campaignPrimaryBtnClass} inline-flex`}
            >
              <FiPlus /> Criar Novo Personagem
            </button>
          </div>
        ) : (
          <div className="mb-6 max-h-60 space-y-3 overflow-y-auto pr-2">
            {availableCharacters.map((character) => (
              <button
                key={character.id}
                type="button"
                onClick={() => onAdd(character.id!)}
                className="w-full rounded-lg border border-lilac/15 bg-[#1A1625] p-4 text-left transition-colors hover:border-gold hover:bg-[#1A1625]"
              >
                <div className="inter font-bold text-gold">{character.nome}</div>
                <div className="inter text-sm text-gray-400">Nível {character.nivel}</div>
              </button>
            ))}
          </div>
        )}

        <div className="flex justify-end">
          <button type="button" className={campaignSecondaryBtnClass} onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
