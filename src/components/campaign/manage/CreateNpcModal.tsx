import { useState } from 'react';
import Modal from '../../Modal';
import {
  campaignInputClass,
  campaignLabelClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
} from '../campaignClasses';

type CreateNpcModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
};

export default function CreateNpcModal({ isOpen, onClose, onCreate }: CreateNpcModalProps) {
  const [newNpcName, setNewNpcName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNpcName) return;
    await onCreate(newNpcName);
    setNewNpcName('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Criar Novo NPC">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="npcName" className={campaignLabelClass}>
            Nome do NPC
          </label>
          <input
            id="npcName"
            type="text"
            value={newNpcName}
            onChange={(e) => setNewNpcName(e.target.value)}
            className={campaignInputClass}
            placeholder="Nome do personagem"
            required
          />
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className={campaignSecondaryBtnClass}>
            Cancelar
          </button>
          <button type="submit" className={campaignPrimaryBtnClass}>
            Criar NPC
          </button>
        </div>
      </form>
    </Modal>
  );
}
