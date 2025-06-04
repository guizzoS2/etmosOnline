import React, { useEffect, useRef, useState } from 'react';

interface TouchDragDropProps {
  children: React.ReactNode;
  onDragStart?: (e: React.DragEvent | TouchEvent) => void;
  onDragEnd?: (e: React.DragEvent | TouchEvent) => void;
  onDrop?: (e: React.DragEvent | TouchEvent) => void;
  onDragOver?: (e: React.DragEvent | TouchEvent) => void;
  className?: string;
  draggable?: boolean;
  dataTransfer?: { [key: string]: string };
}

export default function TouchDragDrop({
  children,
  onDragStart,
  onDragEnd,
  onDrop,
  onDragOver,
  className = '',
  draggable = true,
  dataTransfer = {}
}: TouchDragDropProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [touchStartPos, setTouchStartPos] = useState({ x: 0, y: 0 });
  const elementRef = useRef<HTMLDivElement>(null);
  const dragImageRef = useRef<HTMLDivElement | null>(null);

  // Create a drag image element
  useEffect(() => {
    if (!elementRef.current) return;

    const dragImage = document.createElement('div');
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    dragImage.style.opacity = '0.5';
    dragImage.style.pointerEvents = 'none';
    dragImage.style.zIndex = '1000';
    dragImageRef.current = dragImage;
    document.body.appendChild(dragImage);

    return () => {
      if (dragImageRef.current && document.body.contains(dragImageRef.current)) {
        document.body.removeChild(dragImageRef.current);
      }
    };
  }, []);

  const handleDragStart = (e: React.DragEvent) => {
    if (!draggable) return;
    
    setIsDragging(true);
    
    // Set drag image
    if (dragImageRef.current && elementRef.current) {
      const rect = elementRef.current.getBoundingClientRect();
      dragImageRef.current.style.width = `${rect.width}px`;
      dragImageRef.current.style.height = `${rect.height}px`;
      dragImageRef.current.innerHTML = elementRef.current.innerHTML;
      e.dataTransfer.setDragImage(dragImageRef.current, rect.width / 2, rect.height / 2);
    }

    // Set data transfer
    Object.entries(dataTransfer).forEach(([key, value]) => {
      e.dataTransfer.setData(key, value);
    });

    onDragStart?.(e);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setIsDragging(false);
    onDragEnd?.(e);
  };

  const handleTouchStart = (e: TouchEvent) => {
    if (!draggable || !elementRef.current) return;
    
    const touch = e.touches[0];
    setTouchStartPos({ x: touch.clientX, y: touch.clientY });
    setIsDragging(true);

    // Create a drag event
    const dragEvent = new DragEvent('dragstart', {
      bubbles: true,
      cancelable: true,
      dataTransfer: new DataTransfer()
    });

    // Set data transfer
    Object.entries(dataTransfer).forEach(([key, value]) => {
      dragEvent.dataTransfer?.setData(key, value);
    });

    elementRef.current.dispatchEvent(dragEvent);
    onDragStart?.(e);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging || !elementRef.current) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartPos.x;
    const deltaY = touch.clientY - touchStartPos.y;

    // Create drag over event
    const dragOverEvent = new DragEvent('dragover', {
      bubbles: true,
      cancelable: true,
      clientX: touch.clientX,
      clientY: touch.clientY
    });

    // Find element under touch
    const elementUnderTouch = document.elementFromPoint(touch.clientX, touch.clientY);
    if (elementUnderTouch) {
      elementUnderTouch.dispatchEvent(dragOverEvent);
      onDragOver?.(e);
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (!isDragging || !elementRef.current) return;

    const touch = e.changedTouches[0];
    const elementUnderTouch = document.elementFromPoint(touch.clientX, touch.clientY);

    if (elementUnderTouch) {
      // Create drop event
      const dropEvent = new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        clientX: touch.clientX,
        clientY: touch.clientY,
        dataTransfer: new DataTransfer()
      });

      // Set data transfer
      Object.entries(dataTransfer).forEach(([key, value]) => {
        dropEvent.dataTransfer?.setData(key, value);
      });

      elementUnderTouch.dispatchEvent(dropEvent);
      onDrop?.(e);
    }

    // Create drag end event
    const dragEndEvent = new DragEvent('dragend', {
      bubbles: true,
      cancelable: true
    });

    elementRef.current.dispatchEvent(dragEndEvent);
    setIsDragging(false);
    onDragEnd?.(e);
  };

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, touchStartPos, draggable]);

  return (
    <div
      ref={elementRef}
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`${className} ${isDragging ? 'opacity-50' : ''}`}
    >
      {children}
    </div>
  );
} 