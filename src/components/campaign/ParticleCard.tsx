import { useRef, useState } from 'react';
import type { MagicCard } from '../../types';
import { preloadParticleImages } from '../../lib/imageUtils';
import { useIsMobile } from '../../hooks/useIsMobile';

const particleImageMap = preloadParticleImages();

/** Fired on a board when a card is dropped on it by touch. */
export type TouchDropEvent = Event & { card: MagicCard; boardId: string };

type ParticleCardProps = {
  card: MagicCard;
  style?: React.CSSProperties;
  index?: number;
  boardId?: string;
  onReorder?: (boardId: string, fromIndex: number, toIndex: number) => void;
  canReorder?: boolean;
};

/** One particle card on a board; the board's owner can drag it to reorder. */
export default function ParticleCard({
  card,
  style,
  index,
  boardId,
  onReorder,
  canReorder = false,
}: ParticleCardProps) {
  const isMobile = useIsMobile();
  const [isDragging, setIsDragging] = useState(false);
  const dragPreviewRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Enhanced drag start for reordering
  const handleDragStart = (e: React.DragEvent) => {
    if (canReorder && index !== undefined && boardId) {
      // This is a reorder operation within a board
      e.dataTransfer.setData(
        'application/json',
        JSON.stringify({
          ...card,
          sourceIndex: index,
          sourceBoardId: boardId,
          isReorder: true,
        })
      );
    }
  };

  // Touch drag and drop implementation for both placing and reordering
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canReorder) return; // view-only boards

    e.preventDefault();
    setIsDragging(true);

    // Create drag preview
    const touch = e.touches[0];
    const preview = document.createElement('div');
    preview.className =
      'fixed pointer-events-none z-[70] opacity-80 transform -translate-x-1/2 -translate-y-1/2';
    preview.style.width = '96px';
    preview.style.height = '144px';
    preview.style.backgroundImage = `url(${particleImageMap[card.id]})`;
    preview.style.backgroundSize = 'cover';
    preview.style.backgroundPosition = 'center';
    preview.style.borderRadius = '8px';
    preview.style.left = `${touch.clientX}px`;
    preview.style.top = `${touch.clientY}px`;
    document.body.appendChild(preview);
    dragPreviewRef.current = preview;

    // Add visual feedback to original card
    if (cardRef.current) {
      cardRef.current.style.opacity = '0.5';
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !dragPreviewRef.current) return;

    e.preventDefault();
    const touch = e.touches[0];

    // Update preview position
    dragPreviewRef.current.style.left = `${touch.clientX}px`;
    dragPreviewRef.current.style.top = `${touch.clientY}px`;

    // Highlight drop zones
    const elementUnder = document.elementFromPoint(touch.clientX, touch.clientY);

    // Remove previous highlight
    document.querySelectorAll('.touch-drag-over').forEach((el) => {
      el.classList.remove('touch-drag-over');
    });

    // Add highlight to valid drop zone
    const dropZone = elementUnder?.closest('[data-drop-zone]');
    if (dropZone) {
      dropZone.classList.add('touch-drag-over');
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging) return;

    e.preventDefault();
    setIsDragging(false);

    // Remove drag preview
    if (dragPreviewRef.current) {
      document.body.removeChild(dragPreviewRef.current);
      dragPreviewRef.current = null;
    }

    // Restore original card opacity
    if (cardRef.current) {
      cardRef.current.style.opacity = '1';
    }

    // Remove all highlights
    document.querySelectorAll('.touch-drag-over').forEach((el) => {
      el.classList.remove('touch-drag-over');
    });

    // Handle drop
    const touch = e.changedTouches[0];
    const elementUnder = document.elementFromPoint(touch.clientX, touch.clientY);
    const dropZone = elementUnder?.closest('[data-drop-zone]');

    if (dropZone) {
      const targetBoardId = dropZone.getAttribute('data-board-id');
      const targetIndex = dropZone.getAttribute('data-card-index');

      if (targetBoardId) {
        if (canReorder && index !== undefined && boardId && targetIndex !== null) {
          // This is a reorder operation
          const toIndex = parseInt(targetIndex);
          if (targetBoardId === boardId && toIndex !== index && onReorder) {
            onReorder(boardId, index, toIndex);
          }
        } else {
          // This is a placement operation
          const dropEvent = Object.assign(new Event('touchDrop'), {
            card,
            boardId: targetBoardId,
          }) as TouchDropEvent;
          dropZone.dispatchEvent(dropEvent);
        }
      }
    }
  };

  // Enhanced drag handlers for desktop reordering
  const handleCardDragOver = (e: React.DragEvent) => {
    if (canReorder) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleCardDrop = (e: React.DragEvent) => {
    if (canReorder && index !== undefined && boardId && onReorder) {
      e.preventDefault();
      e.stopPropagation();

      try {
        const dragData = JSON.parse(e.dataTransfer.getData('application/json'));

        if (dragData.isReorder && dragData.sourceBoardId === boardId) {
          const sourceIndex = dragData.sourceIndex;
          const targetIndex = index;

          if (sourceIndex !== targetIndex) {
            onReorder(boardId, sourceIndex, targetIndex);
          }
        }
      } catch (error) {
        console.error('Error handling card drop:', error);
      }
    }
  };

  const label = `${card.name} (${card.abbr}), ${card.category}`;
  const image = { backgroundImage: `url(${particleImageMap[card.id]})`, ...style };

  return (
    <div
      ref={cardRef}
      role="img"
      aria-label={label}
      draggable={!isMobile && canReorder}
      onDragStart={!isMobile ? handleDragStart : undefined}
      onDragOver={!isMobile && canReorder ? handleCardDragOver : undefined}
      onDrop={!isMobile && canReorder ? handleCardDrop : undefined}
      onTouchStart={isMobile && canReorder ? handleTouchStart : undefined}
      onTouchMove={isMobile && canReorder ? handleTouchMove : undefined}
      onTouchEnd={isMobile && canReorder ? handleTouchEnd : undefined}
      className={`relative h-36 w-24 flex-shrink-0 rounded-lg bg-cover bg-center shadow-lg transition-all duration-300 ease-out ${
        canReorder ? (isMobile ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing') : ''
      } ${isDragging ? 'opacity-50' : ''}`}
      style={image}
      title={card.name}
      data-drop-zone={canReorder ? 'true' : undefined}
      data-board-id={canReorder ? boardId : undefined}
      data-card-index={canReorder ? index : undefined}
    />
  );
}
