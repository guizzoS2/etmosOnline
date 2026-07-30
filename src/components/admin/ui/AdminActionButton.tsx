import type { ButtonHTMLAttributes, ReactNode } from 'react';

type AdminActionVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type AdminActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: AdminActionVariant;
  icon?: ReactNode;
};

const VARIANT_CLASS: Record<AdminActionVariant, string> = {
  primary:
    'border border-gold/40 bg-gold text-deep-purple hover:bg-lilac hover:border-lilac focus-visible:ring-gold',
  secondary:
    'border border-lilac/40 bg-[#1A1625] text-soft-white hover:border-gold hover:text-gold focus-visible:ring-lilac',
  danger:
    'border border-red-500/40 bg-[#1A1625] text-red-300 hover:border-red-400 hover:bg-red-900/20 focus-visible:ring-red-400',
  ghost:
    'border border-lilac/20 bg-transparent text-lilac hover:border-gold hover:text-gold focus-visible:ring-lilac',
};

export default function AdminActionButton({
  children,
  variant = 'secondary',
  icon,
  className = '',
  type = 'button',
  ...rest
}: AdminActionButtonProps) {
  return (
    <button
      type={type}
      className={`inter inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0B14] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm ${VARIANT_CLASS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
