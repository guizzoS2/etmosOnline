import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiUser, FiSettings, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  backButtonLink?: string;
  showSettings?: boolean;
  settingsLink?: string;
  customActions?: React.ReactNode;
}

export default function Header({
  title,
  showBackButton = false,
  backButtonLink,
  showSettings = false,
  settingsLink,
  customActions
}: HeaderProps) {
  const { user } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Dashboard', href: '/dashboard' },
  ];

  return (
    <header className="fixed w-full z-20 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
        {/* Left section - Logo and Main Navigation */}
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-serif font-bold text-etmos-gold tracking-wide hover:opacity-90 transition">
            Etmos RPG
          </Link>
          <nav className="flex items-center gap-6">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`text-lg font-semibold transition ${
                    isActive
                      ? 'text-etmos-gold border-b-2 border-etmos-gold'
                      : 'text-etmos-gold hover:underline'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right section - Title, Actions, and User Menu */}
        <div className="flex items-center gap-4">
          {/* Title and Action Buttons */}
          {(title || showBackButton || showSettings || customActions) && (
            <div className="flex items-center gap-3">
              {title && (
                <span className="text-xl font-bold text-etmos-gold">{title}</span>
              )}
              
              {showBackButton && backButtonLink && (
                <Link
                  to={backButtonLink}
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
                  title="Voltar"
                >
                  <FiArrowLeft size={16} />
                </Link>
              )}

              {showSettings && settingsLink && (
                <Link
                  to={settingsLink}
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
                  title="Configurações"
                >
                  <FiSettings size={16} />
                </Link>
              )}

              {customActions}
            </div>
          )}

          {/* User Menu */}
          {user ? (
            <Link
              to="/profile"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition"
              title="Perfil"
            >
              <FiUser size={28} />
            </Link>
          ) : (
            <div className="flex gap-3">
              <Link
                to="/login"
                className="px-4 py-2 rounded-full border border-etmos-gold text-etmos-gold hover:bg-etmos-gold hover:text-etmos-dark transition font-semibold"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-full bg-etmos-gold text-etmos-dark font-semibold hover:bg-opacity-80 transition"
              >
                Signup
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
} 