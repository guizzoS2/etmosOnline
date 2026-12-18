import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  FiChevronRight,
  FiHeart,
  FiMoreVertical,
  FiPlus,
  FiUserMinus,
  FiZap,
} from 'react-icons/fi';
import type { Character, MagicCard } from '../../types';
import { useConfirm } from '../../hooks/useConfirm';
import { resourceMaxima } from '../character-sheet/utils';
import MagicBoard from './MagicBoard';

export const GM_SEAT = 'gm';

type BoardHandlers = {
  onRemoveCard: (boardId: string, cardIndex: number) => void;
  onDropCard: (boardId: string, card: MagicCard) => void;
  onReorderCard: (boardId: string, fromIndex: number, toIndex: number) => void;
  selectedCard: MagicCard | null;
  onTapBoard: (boardId: string) => void;
};

type MesaProps = {
  characters: Character[];
  npcIds: string[];
  isOwner: boolean;
  currentUserId: string | undefined;
  /** Cards in front of each seat, keyed by character id plus the GM seat. */
  boards: Record<string, MagicCard[]>;
  board: BoardHandlers;
  /** Index of the card just placed on a seat, if any. */
  highlightFor: (boardId: string) => number | null;
  onAddCharacter: () => void;
  onRemoveCharacter: (characterId: string) => void;
  /** Phone: opens the particle picker from an empty seat of yours. */
  onPlaceHere?: () => void;
  /** Sits beside the "Mesa" heading (the phone's "Colocar partícula"). */
  action?: ReactNode;
};

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inter shrink-0 rounded border border-lilac/40 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-lilac">
      {children}
    </span>
  );
}

/** "3/7" with its icon; the label is read out, the icon is not. */
function Gauge({ icon, label, value }: { icon: ReactNode; label: string; value: string | null }) {
  return (
    <span className="inline-flex items-center gap-1 tabular-nums" title={label}>
      <span aria-hidden className="text-lilac/80">
        {icon}
      </span>
      <span className="sr-only">{label}:</span>
      {value ?? (
        <>
          <span aria-hidden>—</span>
          <span className="sr-only">só o Mestre vê</span>
        </>
      )}
    </span>
  );
}

/**
 * The play table: one seat per person at it, each with the particles laid in front
 * of them. The Mestre sits first, then you, the other players and the NPCs; an
 * empty chair at the end brings a character in.
 */
export default function Mesa({
  characters,
  npcIds,
  isOwner,
  currentUserId,
  boards,
  board,
  highlightFor,
  onAddCharacter,
  onRemoveCharacter,
  onPlaceHere,
  action,
}: MesaProps) {
  const { confirm, dialog } = useConfirm();
  const [openOptions, setOpenOptions] = useState<string | null>(null);

  const isNpc = (c: Character) => npcIds.includes(c.id!);
  const isMine = (c: Character) => c.userId === currentUserId && !isNpc(c);
  const rank = (c: Character) => (isMine(c) ? 0 : isNpc(c) ? 2 : 1);
  // Stable sort: each group keeps the order it came in.
  const seated = [...characters].sort((a, b) => rank(a) - rank(b));

  /** Taking a character off the table never deletes the sheet. */
  const requestRemove = async (character: Character) => {
    const own = character.userId === currentUserId;
    const ok = await confirm(
      own
        ? {
            title: `Tirar ${character.nome} da campanha?`,
            description: 'Seu personagem sai desta mesa. A ficha continua salva no seu painel.',
            confirmLabel: 'Tirar da campanha',
          }
        : {
            title: `Remover ${character.nome} da campanha?`,
            description:
              'O personagem sai desta mesa. A ficha continua na conta do jogador e pode voltar depois.',
            confirmLabel: 'Remover da campanha',
          }
    );
    if (ok) onRemoveCharacter(character.id!);
  };

  const seatClass = 'min-w-0 px-3 py-3 sm:px-4';
  // A player with nobody at the table yet: the empty chair is the way in.
  const seatless = !isOwner && !characters.some((c) => c.userId === currentUserId);

  const renderCharacterSeat = (character: Character) => {
    const id = character.id!;
    const mine = character.userId === currentUserId;
    const npc = isNpc(character);
    const canViewSheet = mine || isOwner;
    const canRemove = mine || isOwner;
    const showsHealth = isOwner || !npc;
    const max = resourceMaxima(character);
    const optionsOpen = openOptions === id;
    const headingId = `seat-${id}-name`;

    return (
      <section key={id} aria-labelledby={headingId} className={seatClass}>
        <div className="flex min-h-11 items-center gap-2">
          <h3
            id={headingId}
            className="flex min-w-0 flex-1 items-center gap-2 text-base font-semibold"
          >
            {canViewSheet ? (
              <Link
                to={`/characters/${id}`}
                className="group inline-flex min-h-11 min-w-0 items-center gap-1 rounded text-soft-white transition-colors hover:text-lilac"
              >
                <span className="truncate font-cinzel">{character.nome}</span>
                <FiChevronRight
                  size={16}
                  aria-hidden
                  className="shrink-0 text-gray-400 transition-colors group-hover:text-lilac"
                />
              </Link>
            ) : (
              <span className="truncate font-cinzel text-soft-white">{character.nome}</span>
            )}
            {npc ? <Badge>NPC</Badge> : mine ? <Badge>Você</Badge> : null}
          </h3>
          <p className="inter flex shrink-0 items-center gap-3 text-sm text-gray-300">
            <Gauge
              icon={<FiZap size={14} />}
              label="Estresse"
              value={showsHealth ? `${character.fadiga.current}/${max.estresse}` : null}
            />
            <Gauge
              icon={<FiHeart size={14} />}
              label="Ferimentos"
              value={showsHealth ? `${character.ferimentos.current}/${max.ferimentos}` : null}
            />
          </p>
          {canRemove ? (
            <button
              type="button"
              onClick={() => setOpenOptions(optionsOpen ? null : id)}
              aria-expanded={optionsOpen}
              aria-label={`Opções de ${character.nome}`}
              className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-soft-white"
            >
              <FiMoreVertical size={18} aria-hidden />
            </button>
          ) : null}
        </div>
        {optionsOpen ? (
          <div className="mb-2 mt-1 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setOpenOptions(null);
                void requestRemove(character);
              }}
              className="inter inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-400/40 px-4 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/10"
            >
              <FiUserMinus size={16} aria-hidden />
              {mine ? 'Tirar da campanha' : 'Remover da campanha'}
            </button>
          </div>
        ) : null}
        <MagicBoard
          boardId={id}
          cards={boards[id] || []}
          title={character.nome}
          canDrop={mine}
          canRemove={mine || isOwner}
          canReorder={mine || isOwner}
          highlightIndex={highlightFor(id)}
          onPlaceHere={mine ? onPlaceHere : undefined}
          {...board}
        />
      </section>
    );
  };

  const emptyChair = (
    <div className={seatClass}>
      <button
        type="button"
        onClick={onAddCharacter}
        className={`inter flex min-h-16 w-full flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-dashed px-3 py-2 text-sm font-semibold transition-colors ${
          seatless
            ? 'border-lilac/60 text-lilac hover:border-lilac hover:text-soft-white'
            : 'border-lilac/25 text-gray-300 hover:border-lilac/60 hover:text-soft-white'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <FiPlus size={16} aria-hidden />
          Adicionar personagem
        </span>
        {seatless ? (
          <span className="font-normal text-gray-300">Você ainda não tem lugar nesta mesa.</span>
        ) : null}
      </button>
    </div>
  );

  return (
    <section id="mesa-boards" aria-labelledby="mesa-title" className="scroll-mt-2">
      <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
        <h2 id="mesa-title" className="text-lg font-bold text-soft-white">
          Mesa
        </h2>
        {action}
      </div>

      {/* The felt: seats are areas on one surface, split by thin lines. */}
      <div className="mesa-felt overflow-hidden rounded-xl border border-lilac/15">
        <div className="-mb-px grid grid-cols-1 xl:grid-cols-2 [&>*]:border-b [&>*]:border-lilac/10 xl:[&>*:nth-child(odd)]:border-r">
          <section aria-labelledby="seat-gm-name" className={seatClass}>
            <div className="flex min-h-11 items-center gap-2">
              <h3 id="seat-gm-name" className="text-base font-semibold text-soft-white">
                Mestre
              </h3>
              {isOwner ? <Badge>Você</Badge> : null}
            </div>
            <MagicBoard
              boardId={GM_SEAT}
              cards={boards[GM_SEAT] || []}
              title="Mestre"
              canDrop={isOwner}
              canRemove={isOwner}
              canReorder={isOwner}
              highlightIndex={highlightFor(GM_SEAT)}
              onPlaceHere={isOwner ? onPlaceHere : undefined}
              {...board}
            />
          </section>

          {/* Your place comes right after the Mestre's, even while it is still empty. */}
          {seatless ? emptyChair : null}
          {seated.map(renderCharacterSeat)}
          {seatless ? null : emptyChair}
        </div>
      </div>
      {dialog}
    </section>
  );
}
