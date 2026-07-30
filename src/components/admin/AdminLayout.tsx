import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

type AdminLayoutProps = {
  sectionTitle: string;
  adminName: string;
  adminEmail?: string;
  onLogout: () => void;
  children: ReactNode;
};

const mobileLinks = [
  { to: '/admin/overview', label: 'Geral' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/whitelist', label: 'Lista' },
  { to: '/admin/system', label: 'Limites' },
  { to: '/admin/create-admin', label: 'Admin' },
] as const;

export default function AdminLayout({
  sectionTitle,
  adminName,
  adminEmail,
  onLogout,
  children,
}: AdminLayoutProps) {
  return (
    <div className="inter flex min-h-[100dvh] bg-[#0D0B14] text-soft-white">
      <div className="hidden md:flex">
        <AdminSidebar adminName={adminName} adminEmail={adminEmail} onLogout={onLogout} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader title={sectionTitle} />

        <div className="flex gap-2 overflow-x-auto border-b border-lilac/20 bg-[#110E1B] px-4 py-2 shadow-md md:hidden">
          {mobileLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inter shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border border-gold/40 bg-gold text-deep-purple'
                    : 'border border-lilac/30 bg-[#1A1625] text-gray-300 hover:text-soft-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={onLogout}
            className="inter shrink-0 rounded-full border border-lilac/30 bg-[#1A1625] px-3 py-1.5 text-xs font-semibold text-gray-300 transition-colors hover:border-gold hover:text-gold"
          >
            Sair
          </button>
        </div>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
