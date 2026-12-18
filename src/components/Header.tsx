import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { migrateAvatarPath } from '../utils/avatarUtils';
import { FiMenu, FiUser, FiX } from 'react-icons/fi';

const navLinks = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Mural', href: '/mural' },
  { name: 'Bestiário', href: '/bestiary' },
] as const;

export default function Header() {
  const { user } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed left-1/2 top-4 z-50 w-[90%] max-w-7xl -translate-x-1/2 rounded-full border border-lilac/20 bg-[#0D0B14] pt-[env(safe-area-inset-top,0px)] shadow-2xl">
      <div className="nav-safe flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/dashboard"
          className="playfair-display shrink-0 text-lg font-bold tracking-wide text-soft-white sm:text-xl"
        >
          Etmos Online
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex"
          aria-label="Navegação do app"
        >
          {navLinks.map((link) => {
            const isActive =
              location.pathname === link.href ||
              (link.href !== '/dashboard' && location.pathname.startsWith(link.href));
            return (
              <Link
                key={link.name}
                to={link.href}
                className={`inter relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#1A1625] text-gold'
                    : 'text-gray-300 hover:text-soft-white'
                }`}
              >
                {link.name}
                {isActive ? (
                  <span
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold"
                    aria-hidden
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded-full border border-lilac/30 bg-[#1A1625] p-1 pr-3 transition-colors hover:border-gold md:inline-flex"
            >
              {migrateAvatarPath(user.photoURL) ? (
                <img
                  src={migrateAvatarPath(user.photoURL)}
                  alt=""
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lilac text-deep-purple">
                  <FiUser size={16} aria-hidden />
                </span>
              )}
              <span className="inter max-w-[8rem] truncate text-xs font-semibold text-soft-white">
                {user.displayName?.split(' ')[0] || 'Perfil'}
              </span>
            </Link>
          ) : null}

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="rounded-full border border-lilac/30 bg-[#1A1625] p-2 text-soft-white transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:hidden"
            aria-expanded={isMenuOpen}
            aria-label="Abrir menu"
          >
            {isMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] overflow-hidden rounded-2xl border border-lilac/20 bg-[#110E1B] shadow-2xl md:hidden">
          <div className="space-y-1 p-3">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`inter block rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border border-gold/30 bg-[#1A1625] text-gold'
                      : 'text-gray-300 hover:bg-[#1A1625] hover:text-soft-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {user ? (
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="inter mt-1 flex items-center gap-3 rounded-lg border-t border-lilac/20 px-3 py-3 text-sm font-semibold text-gray-300 transition-colors hover:bg-[#1A1625] hover:text-soft-white"
              >
                {migrateAvatarPath(user.photoURL) ? (
                  <img
                    src={migrateAvatarPath(user.photoURL)}
                    alt=""
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lilac text-deep-purple">
                    <FiUser size={16} aria-hidden />
                  </span>
                )}
                Ver Perfil
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
