import React from 'react';
import type { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'icon' | 'third';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isDisabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  icon?: ReactNode;
  fullWidth?: boolean;
  isMobileOnly?: boolean;
  isDesktopOnly?: boolean;
}

export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  className = '',
  type = 'button',
  icon,
  fullWidth = false,
  isMobileOnly = false,
  isDesktopOnly = false
}: ButtonProps) {
  const baseStyles = `
    inline-flex
    items-center
    justify-center
    font-medium
    rounded-lg
    transition-colors
    focus:outline-none
    focus:ring-2
    focus:ring-offset-2
    focus:ring-etmos-purple
    disabled:opacity-50
    disabled:cursor-not-allowed
    active:scale-95
    touch-manipulation
    select-none
    ${fullWidth ? 'w-full' : ''}
    ${isMobileOnly ? 'md:hidden' : ''}
    ${isDesktopOnly ? 'hidden md:inline-flex' : ''}
  `;
  
  const variants = {
    primary: 'bg-etmos-gold text-etmos-purple hover:bg-yellow-600 hover:text-etmos-purple shadow-lg border-2 border-etmos-gold',
    secondary: 'bg-black text-etmos-gold border-2 border-etmos-gold hover:bg-etmos-gold hover:text-etmos-dark',
    third: 'bg-black text-etmos-gold border-2 border-etmos-gold font-bold hover:bg-etmos-gold hover:text-etmos-dark transition flex items-center justify-center gap-2 min-h-[2.5rem]',
    danger: 'bg-black text-red-400 border-2 border-red-400 hover:bg-etmos-gold hover:text-etmos-dark',
    ghost: 'bg-black text-etmos-gold border-2 border-etmos-gold hover:bg-etmos-gold hover:text-etmos-dark',
    icon: 'p-2 text-etmos-gold hover:bg-etmos-dark hover:text-white rounded-full'
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm min-h-[2.5rem] min-w-[2.5rem]',
    md: 'px-4 py-2.5 text-base min-h-[3rem] min-w-[3rem]',
    lg: 'px-6 py-3 text-lg min-h-[3.5rem] min-w-[3.5rem]'
  };

  const loadingSpinner = (
    <svg
      className="animate-spin -ml-1 mr-2 h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );

  // For icon-only buttons, ensure they're square and have proper padding
  const isIconOnly = variant === 'icon' || (!children && icon);
  const iconOnlyClasses = isIconOnly ? 'p-2 aspect-square' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled || isLoading}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${iconOnlyClasses}
        ${className}
      `}
    >
      {isLoading && loadingSpinner}
      {icon && <span className={children ? 'mr-2' : ''}>{icon}</span>}
      {children}
    </button>
  );
} 