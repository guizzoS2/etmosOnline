import { useRef, useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import type { MagicCard } from '../../types';
import { useIsMobile } from '../../hooks/useIsMobile';
import ParticleCard from './ParticleCard';
import ParticleDetail from './ParticleDetail';

type MagicBoardProps = {
  boardId: string;
  cards: MagicCard[];
  /** Who sits here, for the remove buttons' names ("Mestre", a character's name). */
  title: string;
  onRemoveCard: (boardId: string, cardIndex: number) => void;
  onDropCard: (boardId: string, card: MagicCard) => void;
  onReorderCard?: (boardId: string, fromIndex: number, toIndex: number) => void;
  canRemove: boolean;
  canDrop: boolean;
  canReorder?: boolean;
  selectedCard?: MagicCard | null;
  onTapBoard?: (boardId: string) => void;
  /** Index of a card just placed, outlined for a moment. */
  highlightIndex?: number | null;
  /** Own seat: opens the particles (picker on the phone, side panel on desktop) from the empty seat. */
  onPlaceHere?: () => void;
  /** A card's detail opened: notices at the bottom step aside so they don't cover it. */
  onOpenCard?: () => void;
};

/** The cards laid in front of one seat: drop, tap to place, reorder and remove. */
export default function MagicBoard({
  boardId,
  cards,
  title,
  onRemoveCard,
  onDropCard,
  onReorderCard,
  canRemove,
  canDrop,
  canReorder = false,
  selectedCard,
  onTapBoard,
  highlightIndex = null,
  onPlaceHere,
  onOpenCard,
}: MagicBoardProps) {
  const isMobile = useIsMobile();
  /** A card is being dragged over this seat (enter/leave also fire for children, hence the count). */
  const [dragOver, setDragOver] = useState(false);
  const dragDepth = useRef(0);

  /** The card opened in its detail, by index. */
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const awaitingPlacement = Boolean(selectedCard && canDrop && onTapBoard);

  const handleTapBoard = () => {
    if (awaitingPlacement) onTapBoard!(boardId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (canDrop || canReorder) {
      e.preventDefault();
    }
  };

  const handleDragEnter = () => {
    if (!canDrop) return;
    dragDepth.current += 1;
    setDragOver(true);
  };
  const handleDragLeave = () => {
    if (!canDrop) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setDragOver(false);

    try {
      const dragData = JSON.parse(e.dataTransfer.getData('application/json'));

      if (dragData.isReorder && dragData.sourceBoardId === boardId && onReorderCard) {
        // This is a reorder operation within the same board
        // Calculate the drop position based on the mouse position
        const boardElement = e.currentTarget as HTMLElement;
        const cardElements = Array.from(boardElement.querySelectorAll('[data-card-index]'));

        let targetIndex = cards.length; // Default to end of list

        // Find the closest card element to determine drop position
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        for (let i = 0; i < cardElements.length; i++) {
          const cardElement = cardElements[i] as HTMLElement;
          const rect = cardElement.getBoundingClientRect();
          const cardCenterX = rect.left + rect.width / 2;
          const cardCenterY = rect.top + rect.height / 2;

          // Check if mouse is to the left of card center (for horizontal layout)
          // or above card center (for vertical layout)
          if (mouseX < cardCenterX || mouseY < cardCenterY) {
            targetIndex = parseInt(cardElement.getAttribute('data-card-index') || '0');
            break;
          }
        }

        // Perform the reorder if it's a valid move
        const sourceIndex = dragData.sourceIndex;
        if (sourceIndex !== targetIndex && sourceIndex !== targetIndex - 1) {
          onReorderCard(boardId, sourceIndex, targetIndex);
        }
      } else if (!dragData.isReorder && canDrop) {
        // This is a regular card placement from the drawer
        onDropCard(boardId, dragData);
      }
    } catch (error) {
      console.error('Error parsing drag data:', error);
    }
  };

  const inviting = awaitingPlacement || dragOver;
  const placeVerb = isMobile ? 'Toque' : 'Clique';

  return (
    <div
      className={`rounded-lg transition-colors duration-200 ${
        inviting ? 'cursor-pointer bg-gold/[0.06] ring-2 ring-gold/60' : ''
      }`}
      id={`board-${boardId}`}
      data-drop-zone="true"
      data-board-id={boardId}
      onClick={handleTapBoard}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {cards.length > 0 ? (
        <div className="flex flex-wrap gap-3 pb-2 pr-4 pt-4">
          {cards.map((card, index) => (
            <div
              key={`${card.id}-${index}`}
              className={`relative rounded-lg ${
                index === highlightIndex
                  ? 'ring-4 ring-gold ring-offset-2 ring-offset-[#0D0B14] motion-safe:animate-pulse'
                  : ''
              }`}
            >
              <ParticleCard
                card={card}
                index={index}
                boardId={boardId}
                onReorder={onReorderCard}
                canReorder={canReorder}
                // While a card waits to be placed, a tap anywhere on the seat places it.
                onOpen={
                  awaitingPlacement
                    ? handleTapBoard
                    : () => {
                        onOpenCard?.();
                        setOpenIndex(index);
                      }
                }
              />
              {canRemove && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveCard(boardId, index);
                  }}
                  aria-label={`Remover ${card.name} (${title})`}
                  title={`Remover ${card.name}`}
                  className="group/remove absolute -right-4 -top-4 z-10 flex h-11 w-11 items-center justify-center"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#0D0B14] bg-red-700 text-white shadow-md transition-colors group-hover/remove:bg-red-600">
                    <FiX size={14} aria-hidden />
                  </span>
                </button>
              )}
            </div>
          ))}
          {inviting ? (
            // An open place at the end of the row, where the card will land.
            <div className="inter flex h-36 w-24 items-center justify-center rounded-lg border-2 border-dashed border-gold/60 p-2 text-center text-xs font-semibold text-gold">
              {selectedCard ? `${placeVerb} para colocar aqui` : 'Solte aqui'}
            </div>
          ) : null}
        </div>
      ) : (
        <div
          className={`inter flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${
            inviting ? 'min-h-24 justify-center text-gold' : 'min-h-11 text-gray-400'
          }`}
        >
          {awaitingPlacement ? (
            <p className="font-semibold">
              {placeVerb} para colocar {selectedCard!.name} aqui
            </p>
          ) : dragOver ? (
            <p className="font-semibold">Solte para colocar aqui</p>
          ) : (
            <>
              <p>Sem partículas em jogo</p>
              {canDrop && onPlaceHere ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlaceHere();
                  }}
                  className="-mx-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-lilac transition-colors hover:text-soft-white"
                >
                  <FiPlus size={16} aria-hidden />
                  Colocar
                </button>
              ) : null}
            </>
          )}
        </div>
      )}
      {openIndex !== null && cards[openIndex] ? (
        <ParticleDetail
          cards={cards}
          index={openIndex}
          seat={title}
          canReorder={canReorder && Boolean(onReorderCard)}
          canRemove={canRemove}
          onMove={(to) => {
            onReorderCard?.(boardId, openIndex, to);
            setOpenIndex(to);
          }}
          onRemove={() => {
            setOpenIndex(null);
            onRemoveCard(boardId, openIndex);
          }}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </div>
  );
}
