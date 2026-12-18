import type { MagicCard } from '../../types';
import { useIsMobile } from '../../hooks/useIsMobile';
import { particleImageMap } from './particleImages';

type ParticleCardProps = {
  card: MagicCard;
  index: number;
  boardId: string;
  onReorder?: (boardId: string, fromIndex: number, toIndex: number) => void;
  canReorder?: boolean;
  /** Opens the card's detail (what it is, move, remove). */
  onOpen: () => void;
};

/**
 * One particle card on a board. A tap or click opens its detail; with a mouse,
 * the people who may reorder can also drag it along the row.
 */
export default function ParticleCard({
  card,
  index,
  boardId,
  onReorder,
  canReorder = false,
  onOpen,
}: ParticleCardProps) {
  const isMobile = useIsMobile();
  const draggable = !isMobile && canReorder;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ ...card, sourceIndex: index, sourceBoardId: boardId, isReorder: true })
    );
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!onReorder) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      const dragData = JSON.parse(e.dataTransfer.getData('application/json'));
      if (dragData.isReorder && dragData.sourceBoardId === boardId && dragData.sourceIndex !== index) {
        onReorder(boardId, dragData.sourceIndex, index);
      }
    } catch (error) {
      console.error('Error handling card drop:', error);
    }
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        // A tap on a card is never a tap on the seat behind it.
        e.stopPropagation();
        onOpen();
      }}
      aria-label={`${card.name}, ${card.category}. Ver detalhes`}
      title={card.name}
      draggable={draggable}
      onDragStart={draggable ? handleDragStart : undefined}
      onDragOver={draggable ? handleDragOver : undefined}
      onDrop={draggable ? handleDrop : undefined}
      data-card-index={canReorder ? index : undefined}
      className={`relative block h-36 w-24 flex-shrink-0 rounded-lg bg-cover bg-center shadow-lg transition-transform duration-200 ease-out [@media(hover:hover)]:hover:-translate-y-0.5 ${
        draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
      style={{ backgroundImage: `url(${particleImageMap[card.id]})` }}
    />
  );
}
