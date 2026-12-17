import type { ReactNode } from 'react';
import { FiExternalLink, FiHeart, FiZap } from 'react-icons/fi';
import type { Character } from '../../../types';
import { entityCardClass } from '../campaignClasses';

type CharacterSummaryCardProps = {
  character: Character;
  onOpen: () => void;
  onRemove: () => void;
  removeTitle: string;
  removeIcon: ReactNode;
};

/** Clickable summary of a player character or NPC: level, health and attributes. */
export default function CharacterSummaryCard({
  character,
  onOpen,
  onRemove,
  removeTitle,
  removeIcon,
}: CharacterSummaryCardProps) {
  const handleRemoveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove();
  };

  return (
    <div onClick={onOpen} className={entityCardClass}>
      <div className="mb-3 flex items-start justify-between">
        <h4 className="inter text-sm font-bold text-gold lg:text-base">{character.nome}</h4>
        <div className="flex items-center gap-1">
          <div
            className="rounded-full p-1 text-gray-400 opacity-100 transition group-hover:text-soft-white lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
            title="Abrir ficha"
          >
            <FiExternalLink size={14} />
          </div>
          <button
            type="button"
            onClick={handleRemoveClick}
            className="rounded-full p-1 text-red-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
            title={removeTitle}
            aria-label={`${removeTitle}: ${character.nome}`}
          >
            {removeIcon}
          </button>
        </div>
      </div>
      <div className="inter mb-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
          <span className="text-gray-400">Nível:</span> {character.nivel}
        </div>
        <div>
          <span className="text-gray-400">Idade:</span> {character.idade}
        </div>
        <div className="flex items-center gap-2">
          <FiHeart className="text-red-400" size={14} /> {character.ferimentos.current}/
          {character.ferimentos.max}
        </div>
        <div className="flex items-center gap-2">
          <FiZap className="text-yellow-400" size={14} /> {character.fadiga.current}/
          {character.fadiga.max}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 rounded-md border border-lilac/10 bg-[#0D0B14] p-2">
        <div className="text-center">
          <div className="text-xs text-red-400">Alma</div>
          <div className="font-bold">{character.atributos.alma}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-yellow-400">Corpo</div>
          <div className="font-bold">{character.atributos.corpo}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-blue-400">Mente</div>
          <div className="font-bold">{character.atributos.mente}</div>
        </div>
      </div>
    </div>
  );
}
