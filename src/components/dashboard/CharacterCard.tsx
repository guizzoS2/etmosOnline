import { FiTrash2 } from 'react-icons/fi';
import type { Character } from '../../types';

type CharacterCardProps = {
  character: Character;
  onOpen: (character: Character) => void;
  onDelete: (character: Character) => void;
};

function formatSchoolYear(ano: number): string {
  if (ano === 1) return '1º Ano';
  if (ano === 2) return '2º Ano';
  if (ano === 3) return '3º Ano';
  if (ano === 4) return 'Graduação';
  if (ano === 5) return 'Graduado';
  return `${ano}º Ano`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getDescription(character: Character): string {
  const fromConceito =
    character.conceito?.basicos?.trim() ||
    character.conceito?.aparencia?.trim() ||
    character.conceito?.valores?.trim() ||
    '';
  if (fromConceito) return fromConceito;
  return 'Uma história ainda em branco — abra a ficha para forjar o destino.';
}

export default function CharacterCard({ character, onOpen, onDelete }: CharacterCardProps) {
  const createdLabel = character.createdAt?.toDate
    ? character.createdAt.toDate().toLocaleDateString('pt-BR')
    : '—';
  const description = getDescription(character);
  const initials = getInitials(character.nome);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl transition-colors hover:border-gold/40 hover:shadow-2xl">
      <button
        type="button"
        onClick={() => onOpen(character)}
        className="flex h-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
      >
        <div className="relative aspect-video w-full overflow-hidden border-b border-lilac/20 bg-[#1A1625]">
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#1B132D] via-[#1A1625] to-[#0D0B14]"
            aria-hidden
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <span className="playfair-display flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-[#0D0B14] text-xl font-bold text-gold shadow-lg">
              {initials}
            </span>
            <span className="inter text-[10px] font-semibold uppercase tracking-widest text-lilac/80">
              Carta de personagem
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <h3 className="playfair-display line-clamp-1 text-lg font-bold text-soft-white transition-colors group-hover:text-gold">
            {character.nome}
          </h3>
          <p className="inter line-clamp-3 flex-1 text-sm leading-relaxed text-gray-300">
            {description}
          </p>

          <div className="mt-auto flex flex-wrap gap-2 border-t border-lilac/20 pt-3">
            <span className="inter rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold">
              Nv. {character.nivel}
            </span>
            <span className="inter rounded-full border border-lilac/40 bg-lilac/15 px-2.5 py-0.5 text-xs font-semibold text-lilac">
              {formatSchoolYear(character.anoEscolar)}
            </span>
            <span className="inter rounded-full border border-lilac/20 bg-[#0D0B14] px-2.5 py-0.5 text-xs font-semibold text-gray-400">
              {createdLabel}
            </span>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onDelete(character)}
        className="absolute right-2 top-2 z-10 rounded-lg border border-red-500/30 bg-[#0D0B14]/90 p-2 text-red-300 opacity-100 transition-colors hover:border-red-400 hover:bg-red-900/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 sm:opacity-0 sm:group-hover:opacity-100"
        title="Excluir personagem"
        aria-label={`Excluir ${character.nome}`}
      >
        <FiTrash2 size={14} />
      </button>
    </article>
  );
}
