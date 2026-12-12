import { useState } from 'react';
import type { Character } from '../../types';

type AddCharacterModalProps = {
  /** The user's characters that are free to join this campaign. */
  availableCharacters: Character[];
  onAdd: (characterId: string) => void;
  /** Starts creating a new character with this name. */
  onCreate: (name: string) => void;
  onClose: () => void;
};

/** Picks one of the user's free characters for the campaign, or starts a new one. */
export default function AddCharacterModal({
  availableCharacters,
  onAdd,
  onCreate,
  onClose,
}: AddCharacterModalProps) {
  const [newCharacterName, setNewCharacterName] = useState('');

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 modal-safe">
      <div className="bg-[#1A1625] rounded-xl p-6 w-full max-w-md shadow-lg border border-white/10 mx-4">
        <h3 className="text-xl font-bold text-gold mb-4">Adicionar Personagem à Campanha</h3>

        {availableCharacters.length > 0 ? (
          <div className="space-y-3 mb-6">
            <p className="text-gray-200 text-sm">
              Escolha um personagem para adicionar a esta campanha:
            </p>
            {availableCharacters.map((character) => (
              <button
                key={character.id}
                onClick={() => onAdd(character.id!)}
                className="w-full rounded-lg border border-lilac/15 bg-[#1A1625] p-3 text-left transition hover:border-gold"
              >
                <div className="font-bold text-gold">{character.nome}</div>
                <div className="text-sm text-gray-400">
                  Nível {character.nivel} • {character.anoEscolar}º Ano
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-gray-200 mb-4">
              Você não tem personagens disponíveis para adicionar.
            </p>
            <p className="text-sm text-gray-400 mb-4">Crie um novo personagem primeiro:</p>
            <div className="space-y-3">
              <input
                type="text"
                value={newCharacterName}
                onChange={(e) => setNewCharacterName(e.target.value)}
                placeholder="Nome do personagem"
                className="inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] p-3 text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
              <button
                onClick={() => onCreate(newCharacterName.trim())}
                disabled={!newCharacterName.trim()}
                className="inter w-full rounded-lg bg-lilac px-4 py-2 font-semibold text-deep-purple transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500"
              >
                Criar Personagem
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
