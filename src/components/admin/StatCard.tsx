import type { ReactNode } from 'react';

type StatCardProps = {
  icon: ReactNode;
  title: string;
  value: number;
  description: string;
};

export default function StatCard({ icon, title, value, description }: StatCardProps) {
  return (
    <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-6 shadow-xl transition-colors hover:border-gold/40">
      <div className="mb-4 flex items-center gap-4">
        <div className="rounded-lg border border-lilac/30 bg-[#1A1625] p-3 text-lilac shadow-md">
          {icon}
        </div>
        <h3 className="playfair-display text-lg font-bold text-gold">{title}</h3>
      </div>
      <p className="inter mb-2 text-3xl font-bold text-soft-white">{value}</p>
      <p className="inter text-sm text-gray-300">{description}</p>
    </div>
  );
}
