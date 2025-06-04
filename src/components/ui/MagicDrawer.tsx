import React, { useEffect, useState } from 'react';
import { FiX, FiChevronUp, FiChevronDown } from 'react-icons/fi';

interface MagicDrawerProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ReactNode;
  className?: string;
  position?: 'left' | 'right' | 'bottom';
  variant?: 'chat' | 'cards';
  onToggleExpand?: () => void;
  isExpanded?: boolean;
  showBackdrop?: boolean;
}

export default function MagicDrawer({
  children,
  isOpen,
  onClose,
  title,
  icon,
  className = '',
  position = 'right',
  variant = 'chat',
  onToggleExpand,
  isExpanded = false,
  showBackdrop = true
}: MagicDrawerProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [drawerHeight, setDrawerHeight] = useState('100vh');

  // Check if we're on mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // Adjust drawer height on mobile to account for browser UI
      if (window.innerWidth < 768) {
        setDrawerHeight(`${window.innerHeight}px`);
      } else {
        setDrawerHeight('100vh');
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Prevent body scroll when drawer is open on mobile
  useEffect(() => {
    if (isMobile && isOpen) {
      // Only prevent scrolling for chat drawer, not cards drawer
      if (variant === 'chat') {
        document.body.style.overflow = 'hidden';
      } else {
        // For cards drawer, add bottom padding to ensure content is scrollable above drawer
        document.body.style.paddingBottom = position === 'bottom' ? '50vh' : '0';
        document.body.style.overflow = 'auto';
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingBottom = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingBottom = '';
    };
  }, [isMobile, isOpen, variant, position]);

  const getDrawerClasses = () => {
    const baseClasses = `
      fixed
      bg-etmos-dark
      border-etmos-purple
      transform
      transition-all
      duration-300
      ease-in-out
      flex
      flex-col
      ${className}
    `;

    if (isMobile) {
      if (position === 'bottom') {
        return `
          ${baseClasses}
          bottom-0
          left-0
          right-0
          w-full
          ${variant === 'chat' ? 'h-[60vh]' : 'h-[45vh]'}
          ${isOpen ? 'translate-y-0' : 'translate-y-full'}
          border-t
          rounded-t-xl
          z-50
          ${isExpanded ? 'h-[90vh]' : ''}
        `;
      }
      return `
        ${baseClasses}
        top-0
        ${position === 'right' ? 'right-0' : 'left-0'}
        h-[${drawerHeight}]
        w-full
        ${isOpen ? 'translate-x-0' : position === 'right' ? 'translate-x-full' : '-translate-x-full'}
        border-l
        z-45
      `;
    }

    return `
      ${baseClasses}
      top-0
      ${position === 'right' ? 'right-0' : 'left-0'}
      h-[${drawerHeight}]
      w-96
      ${isOpen ? 'translate-x-0' : position === 'right' ? 'translate-x-full' : '-translate-x-full'}
      border-l
      z-45
    `;
  };

  const backdropClasses = `
    fixed inset-0
    bg-black bg-opacity-50
    transition-opacity duration-300
    ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
    z-35
  `;

  return (
    <>
      {/* Backdrop for mobile - only show when showBackdrop is true and for certain variants */}
      {isMobile && showBackdrop && variant === 'chat' && (
        <div
          className={backdropClasses}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div className={getDrawerClasses()}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-etmos-purple flex-shrink-0">
          <div className="flex items-center space-x-2">
            {icon && <span className="text-etmos-gold">{icon}</span>}
            <h2 className="text-lg font-semibold text-etmos-gold">{title}</h2>
          </div>
          <div className="flex items-center space-x-2">
            {isMobile && variant === 'chat' && onToggleExpand && (
              <button
                onClick={onToggleExpand}
                className="p-2 text-etmos-gold hover:text-white transition-colors"
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <FiChevronDown size={20} /> : <FiChevronUp size={20} />}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-etmos-gold hover:text-white transition-colors"
              aria-label="Close drawer"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className={`
          flex-1
          overflow-y-auto
          p-4
          min-h-0
          ${variant === 'cards' && isMobile ? 'flex flex-col space-y-4' : ''}
        `}>
          {children}
        </div>

        {/* Mobile card drawer indicator */}
        {isMobile && variant === 'cards' && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-etmos-purple opacity-50 flex-shrink-0" />
        )}
      </div>
    </>
  );
} 