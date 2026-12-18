import { useState } from 'react';
import type { Character } from '../../types';
import Modal from '../Modal';
import { campaignPrimaryBtnClass } from './campaignClasses';

type AddCharacterModalProps = {
  /** The user's characters that are free to join this campaign. */
  availableCharacters: Character[];
  onAdd: (characterId: string) => void;
  /** Starts creating a new character with this name. */
  onCreate: (name: string) => void;
  onClose: () => void;
  /** Set while a character is being added, to block a second tap. */
  busy?: boolean;
};

/** Picks one of the user's free characters for the campaign, or starts a new one. */
export default function AddCharacterModal({
  availableCharacters,
  onAdd,
  onCreate,
  onClose,
  busy = false,
}: AddCharacterModalProps) {
  const [newCharacterName, setNewCharacterName] = useState('');
  const name = newCharacterName.trim();

  return (
    <Modal isOpen onClose={onClose} title="Adicionar personagem">
      {availableCharacters.length > 0 ? (
        <div className="mb-6 space-y-2">
          <p className="inter text-sm text-gray-300">Seus personagens livres:</p>
          {availableCharacters.map((character) => (
            <button
              key={character.id}
              type="button"
              disabled={busy}
              onClick={() => onAdd(character.id!)}
              className="inter w-full rounded-lg border border-lilac/15 bg-[#1A1625] p-3 text-left transition-colors hover:border-lilac/60 disabled:opacity-60"
            >
              <span className="block font-semibold text-soft-white">{character.nome}</span>
              <span className="block text-sm text-gray-400">
                Nível {character.nivel} · {character.anoEscolar}º ano
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="inter mb-4 text-sm text-gray-300">
          Você não tem personagens livres. Crie um para sentar à mesa.
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name) onCreate(name);
        }}
        className="space-y-3"
      >
        <label className="inter block text-sm font-semibold text-soft-white">
          {availableCharacters.length > 0 ? 'Ou crie um novo' : 'Nome do personagem'}
          <input
            type="text"
            value={newCharacterName}
            onChange={(e) => setNewCharacterName(e.target.value)}
            placeholder="Ex.: Lia Moraes"
            className="inter mt-1 block min-h-11 w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 font-normal text-soft-white focus:border-lilac focus:outline-none focus:ring-1 focus:ring-lilac"
          />
        </label>
        <button
          type="submit"
          disabled={!name}
          className={`${campaignPrimaryBtnClass} w-full justify-center`}
        >
          Criar e abrir a ficha
        </button>
      </form>
    </Modal>
  );
}
