import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiDroplet, FiExternalLink, FiZap } from 'react-icons/fi';
import type { Character } from '../../../types';
import { resourceMaxima } from '../../character-sheet/utils';
import { entityCardActionClass, entityCardClass, entityCardLinkClass } from '../campaignClasses';

type CharacterSummaryCardProps = {
  character: Character;
  /** Where the card leads: the character's sheet. */
  to: string;
  onRemove: () => void;
  removeTitle: string;
  removeIcon: ReactNode;
};

/** Clickable summary of a player character or NPC: level, health and attributes. */
export default function CharacterSummaryCard({
  character,
  to,
  onRemove,
  removeTitle,
  removeIcon,
}: CharacterSummaryCardProps) {
  const maxima = resourceMaxima(character);
  return (
    <div className={entityCardClass}>
      <div className="-mt-1 mb-2 flex min-h-11 items-center justify-between gap-2">
        <Link to={to} className={`${entityCardLinkClass} inline-flex min-w-0 items-center gap-2`}>
          <span className="truncate">{character.nome}</span>
          <FiExternalLink
            size={14}
            aria-hidden
            className="shrink-0 text-gray-400 transition group-hover:text-soft-white"
          />
        </Link>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onRemove}
            className={entityCardActionClass}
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
          <FiZap className="text-lilac/80" size={14} aria-hidden />
          <span className="text-gray-400">Estresse</span>
          {character.fadiga.current}/{maxima.estresse}
        </div>
        <div className="flex items-center gap-2">
          <FiDroplet className="text-lilac/80" size={14} aria-hidden />
          <span className="text-gray-400">Ferimentos</span>
          {character.ferimentos.current}/{maxima.ferimentos}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 rounded-md border border-lilac/10 bg-[#0D0B14] p-2">
        <div className="text-center">
          <div className="text-xs text-gray-400">Alma</div>
          <div className="font-bold">{character.atributos.alma}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400">Corpo</div>
          <div className="font-bold">{character.atributos.corpo}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400">Mente</div>
          <div className="font-bold">{character.atributos.mente}</div>
        </div>
      </div>
    </div>
  );
}
