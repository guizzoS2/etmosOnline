import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import type { MagicCard } from '../../types';
import { useIsMobile } from '../../hooks/useIsMobile';
import ParticleCard, { type TouchDropEvent } from './ParticleCard';

type MagicBoardProps = {
  boardId: string;
  cards: MagicCard[];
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
};

/** A board of placed particle cards: drop, tap to place, reorder and remove. */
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
}: MagicBoardProps) {
  const isMobile = useIsMobile();

  useEffect(() => {
    const handleTouchDrop = (event: Event) => {
      const { card, boardId: targetBoardId } = event as TouchDropEvent;
      if (canDrop && card && targetBoardId === boardId) {
        onDropCard(boardId, card);
      }
    };
    const boardElement = document.querySelector(`[data-board-id="${boardId}"]`);
    if (boardElement) {
      boardElement.addEventListener('touchDrop', handleTouchDrop);
      return () => boardElement.removeEventListener('touchDrop', handleTouchDrop);
    }
  }, [boardId, canDrop, onDropCard]);

  const awaitingPlacement = Boolean(selectedCard && canDrop && onTapBoard);

  const handleTapBoard = () => {
    if (awaitingPlacement) onTapBoard!(boardId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (canDrop || canReorder) {
      e.preventDefault();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();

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

  return (
    <div
      className={`bg-black/20 rounded-lg p-4 transition-all duration-200 ${canDrop ? 'touch-drag-zone' : ''} ${
        awaitingPlacement ? 'cursor-pointer ring-2 ring-gold/60' : ''
      }`}
      id={`board-${boardId}`}
      data-drop-zone="true"
      data-board-id={boardId}
      onClick={handleTapBoard}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <h4 className="font-bold text-gold mb-3">{title}</h4>
      <div
        className={`flex flex-wrap items-center justify-center gap-3 rounded-lg p-2 ${
          cards.length === 0 && !canDrop
            ? 'min-h-0'
            : 'min-h-[10rem] border-2 border-dashed border-lilac/25'
        }`}
      >
        {cards.map((card, index) => (
          <div
            key={`${card.id}-${index}`}
            className={`relative rounded-lg ${
              index === highlightIndex ? 'ring-4 ring-gold ring-offset-2 ring-offset-[#0D0B14] motion-safe:animate-pulse' : ''
            }`}
          >
            <ParticleCard
              card={card}
              isTableau={true}
              index={index}
              boardId={boardId}
              onReorder={onReorderCard}
              canReorder={canReorder}
            />
            {canRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveCard(boardId, index);
                }}
                aria-label={`Remover ${card.name} do ${title}`}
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
        {cards.length === 0 && (
          <p className="inter mx-auto self-center text-sm text-gray-300">
            {awaitingPlacement
              ? `${isMobile ? 'Toque' : 'Clique'} aqui para colocar ${selectedCard!.name}`
              : canDrop
                ? isMobile
                  ? 'Use “Colocar partícula” para pôr uma aqui'
                  : 'Arraste uma partícula ou escolha uma na gaveta'
                : 'Nenhuma partícula em jogo'}
          </p>
        )}
      </div>
    </div>
  );
}
