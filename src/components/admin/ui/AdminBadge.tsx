import type { ReactNode } from 'react';

type AdminBadgeVariant = 'active' | 'inactive' | 'admin' | 'user' | 'neutral';

type AdminBadgeProps = {
  children: ReactNode;
  variant?: AdminBadgeVariant;
};

const VARIANT_CLASS: Record<AdminBadgeVariant, string> = {
  active: 'border-gold/40 bg-gold/15 text-gold',
  inactive: 'border-red-500/40 bg-red-500/10 text-red-300',
  admin: 'border-lilac/40 bg-lilac/15 text-lilac',
  user: 'border-white/15 bg-[#1A1625] text-soft-white',
  neutral: 'border-lilac/20 bg-[#0D0B14] text-gray-300',
};

export default function AdminBadge({ children, variant = 'neutral' }: AdminBadgeProps) {
  return (
    <span
      className={`inter inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASS[variant]}`}
    >
      {children}
    </span>
  );
}
