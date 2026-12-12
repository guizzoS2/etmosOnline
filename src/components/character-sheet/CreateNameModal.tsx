import type { FormEvent } from 'react';
import Modal from '../Modal';
import { authLabelClass } from '../auth/AuthLayout';
import { sheetInputClass, sheetPrimaryBtnClass, sheetSecondaryBtnClass } from './sheetClasses';

/** Asks for the name of a character before it is created. */
export default function CreateNameModal({
  isOpen,
  name,
  isCreating,
  onNameChange,
  onSubmit,
  onClose,
}: {
  isOpen: boolean;
  name: string;
  isCreating: boolean;
  onNameChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Criar Novo Personagem">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="characterName" className={authLabelClass}>
            Nome do Personagem
          </label>
          <input
            id="characterName"
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className={sheetInputClass}
            placeholder="Digite o nome do personagem"
            required
            autoFocus
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={sheetSecondaryBtnClass}>
            Cancelar
          </button>
          <button type="submit" className={sheetPrimaryBtnClass} disabled={isCreating}>
            {isCreating ? 'Criando...' : 'Criar Personagem'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
