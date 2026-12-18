import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiFileText, FiMoreVertical, FiPlus, FiUserMinus } from 'react-icons/fi';
import type { Character, MagicCard } from '../../types';
import { useConfirm } from '../../hooks/useConfirm';
import {
  getEstresseCondition,
  getFerimentosCondition,
  resourceMaxima,
} from '../character-sheet/utils';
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
  /** Opens the particles from an empty seat of yours. */
  onPlaceHere?: () => void;
  /** Sits beside the "Mesa" heading (the phone's "Colocar partícula"). */
  action?: ReactNode;
};

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inter shrink-0 rounded border border-lilac/40 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-lilac">
      {children}
    </span>
  );
}

/** "Estresse 3/7", plus the condition once it is not Saudável ("· No limite", "· Inconsciente"). */
function Stat({
  label,
  current,
  max,
  condition,
}: {
  label: string;
  current: number;
  max: number;
  condition: { text: string; color: string };
}) {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="text-gray-400">{label}</span>
      <span className="font-semibold tabular-nums text-soft-white">
        {current}/{max}
      </span>
      {condition.text !== 'Saudável' ? (
        <span className={`font-semibold ${condition.color}`}>· {condition.text}</span>
      ) : null}
    </span>
  );
}

/** The ⋮ options of a seat: a small menu that closes on Esc or a click outside. */
function SeatMenu({
  label,
  children,
}: {
  label: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative -mr-2 shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={label}
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-soft-white"
      >
        <FiMoreVertical size={18} aria-hidden />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-20 mt-1 min-w-[13rem] rounded-lg border border-lilac/25 bg-[#1A1625] p-1 shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

const menuItemClass =
  'inter flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-left text-sm font-semibold transition-colors';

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
          {canRemove ? (
            <SeatMenu label={`Opções de ${character.nome}`}>
              {(close) => (
                <>
                  {canViewSheet ? (
                    <Link
                      to={`/characters/${id}`}
                      className={`${menuItemClass} text-soft-white hover:bg-white/5`}
                    >
                      <FiFileText size={16} aria-hidden />
                      Abrir ficha
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      void requestRemove(character);
                    }}
                    className={`${menuItemClass} text-red-300 hover:bg-red-500/10`}
                  >
                    <FiUserMinus size={16} aria-hidden />
                    {mine ? 'Tirar da campanha' : 'Remover da campanha'}
                  </button>
                </>
              )}
            </SeatMenu>
          ) : null}
        </div>
        {/* Players don't see how an NPC is doing; the Mestre and everyone else's do. */}
        {showsHealth ? (
          <p className="inter -mt-1 mb-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm">
            <Stat
              label="Estresse"
              current={character.fadiga.current}
              max={max.estresse}
              condition={getEstresseCondition(character.fadiga.current, max.estresse)}
            />
            <Stat
              label="Ferimentos"
              current={character.ferimentos.current}
              max={max.ferimentos}
              condition={getFerimentosCondition(character.ferimentos.current, max.ferimentos)}
            />
          </p>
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
        <h2 id="mesa-title" className="text-base font-bold text-soft-white sm:text-lg">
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
