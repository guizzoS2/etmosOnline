import React, { useState, useEffect } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import TouchDragDrop from '../TouchDragDrop';
import Button from './Button';
import { FiPlus, FiX } from 'react-icons/fi';

interface DraggableCardProps {
  children: React.ReactNode;
  id: string;
  onDragStart?: (e: React.DragEvent | TouchEvent) => void;
  onDragEnd?: (e: React.DragEvent | TouchEvent) => void;
  onDrop?: (e: React.DragEvent | TouchEvent) => void;
  className?: string;
  isDraggable?: boolean;
  data?: { [key: string]: string };
  onAddCard?: () => void;
  onRemoveCard?: () => void;
  isDropZone?: boolean;
  availableCards?: Array<{ id: string; name: string }>;
  onCardSelect?: (cardId: string) => void;
}

export default function DraggableCard({
  children,
  id,
  onDragStart,
  onDragEnd,
  onDrop,
  className = '',
  isDraggable = true,
  data = {},
  onAddCard,
  onRemoveCard,
  isDropZone = false,
  availableCards = [],
  onCardSelect
}: DraggableCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showCardMenu, setShowCardMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleDragStart = (e: React.DragEvent | TouchEvent) => {
    if (isDropZone) return;
    setIsDragging(true);
    onDragStart?.(e);
  };

  const handleDragEnd = (e: React.DragEvent | TouchEvent) => {
    setIsDragging(false);
    onDragEnd?.(e);
  };

  const handleDrop = (e: React.DragEvent | TouchEvent) => {
    setIsDragging(false);
    if (isDropZone) {
      setShowCardMenu(true);
    }
    onDrop?.(e);
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (isDropZone) {
      e.preventDefault();
      setShowCardMenu(true);
    }
  };

  const cardClasses = `
    relative
    bg-etmos-dark
    border
    ${isDropZone ? 'border-dashed border-etmos-purple' : 'border-etmos-purple'}
    rounded-lg
    p-4
    shadow-lg
    transition-all
    duration-200
    ${isDragging ? 'opacity-50 scale-105' : 'hover:border-etmos-gold'}
    ${isDropZone ? 'min-h-[200px] flex items-center justify-center' : ''}
    ${className}
  `;

  return (
    <>
      <div
        onTouchStart={handleTouchStart}
        className={cardClasses}
      >
        <TouchDragDrop
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDrop={handleDrop}
          draggable={isDraggable && !isDropZone}
          dataTransfer={{ id, ...data }}
          className="w-full h-full"
        >
          {isDropZone ? (
            <div className="flex flex-col items-center justify-center space-y-2">
              <Button
                variant="icon"
                onClick={() => setShowCardMenu(true)}
                className="text-etmos-gold hover:text-white"
              >
                <FiPlus size={24} />
              </Button>
              <span className="text-etmos-gold text-sm">Drop cards here</span>
            </div>
          ) : (
            <>
              {children}
              {onRemoveCard && (
                <Button
                  variant="icon"
                  onClick={onRemoveCard}
                  className="absolute top-2 right-2 text-etmos-gold hover:text-red-500"
                  size="sm"
                >
                  <FiX size={16} />
                </Button>
              )}
            </>
          )}
        </TouchDragDrop>
      </div>

      {/* Mobile Card Menu */}
      {isMobile && showCardMenu && isDropZone && (
        <div className="fixed bottom-0 left-0 right-0 bg-etmos-dark border-t border-etmos-purple p-4 rounded-t-xl z-60">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-etmos-gold">Select a Card</h3>
            <Button
              variant="icon"
              onClick={() => setShowCardMenu(false)}
            >
              <FiX size={20} />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto">
            {availableCards.map((card) => (
              <Button
                key={card.id}
                variant="secondary"
                onClick={() => {
                  onCardSelect?.(card.id);
                  setShowCardMenu(false);
                }}
                className="text-sm py-2"
              >
                {card.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </>
  );
} 