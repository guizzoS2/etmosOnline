import { NavLink } from 'react-router-dom';
import {
  FiActivity,
  FiLogOut,
  FiSettings,
  FiShield,
  FiUserPlus,
  FiUsers,
} from 'react-icons/fi';

const links = [
  { to: '/admin/overview', label: 'Visão Geral', icon: FiActivity },
  { to: '/admin/users', label: 'Usuários', icon: FiUsers },
  { to: '/admin/whitelist', label: 'Whitelist', icon: FiShield },
  { to: '/admin/system', label: 'Limites', icon: FiSettings },
  { to: '/admin/create-admin', label: 'Novo Admin', icon: FiUserPlus },
] as const;

type AdminSidebarProps = {
  adminName: string;
  adminEmail?: string;
  onLogout: () => void;
};

export default function AdminSidebar({ adminName, adminEmail, onLogout }: AdminSidebarProps) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-lilac/20 bg-[#110E1B] shadow-2xl">
      <div className="border-b border-lilac/20 px-5 py-6">
        <p className="playfair-display text-xl font-bold text-soft-white">Etmos Online</p>
        <p className="inter mt-1 text-xs font-semibold uppercase tracking-wider text-lilac">
          Admin Console
        </p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Seções administrativas">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `inter group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                isActive
                  ? 'border border-gold/30 bg-[#1A1625] text-gold shadow-md'
                  : 'border border-transparent text-gray-300 hover:border-lilac/20 hover:bg-[#1A1625] hover:text-soft-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r ${
                    isActive ? 'bg-gold' : 'bg-transparent group-hover:bg-lilac/40'
                  }`}
                  aria-hidden
                />
                <Icon size={18} className={isActive ? 'text-gold' : 'text-lilac'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-3 border-t border-lilac/20 p-4">
        <div className="rounded-xl border border-lilac/20 bg-[#1A1625] p-3 shadow-md">
          <p className="inter truncate text-sm font-semibold text-soft-white">{adminName}</p>
          {adminEmail ? (
            <p className="inter mt-0.5 truncate text-xs text-gray-400">{adminEmail}</p>
          ) : null}
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gold" aria-hidden />
            <span className="inter text-[11px] text-lilac">Sistema online</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inter flex w-full items-center justify-center gap-2 rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2.5 text-sm font-semibold text-soft-white transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <FiLogOut size={16} />
          Sair
        </button>
      </div>
    </aside>
  );
}
