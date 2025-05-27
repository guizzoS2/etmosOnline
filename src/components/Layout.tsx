import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const navigation = [
    { name: 'Dashboard', href: '/' },
    { name: 'Campanhas', href: '/campaigns' },
    { name: 'Personagens', href: '/characters' },
    { name: 'Sessões', href: '/sessions' },
  ];

  return (
    <div className="min-h-screen bg-etmos-dark">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-etmos-purple">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 bg-etmos-purple border-b border-etmos-gold border-opacity-20">
            <h1 className="text-xl font-serif font-bold text-etmos-gold">
              Etmos Online
            </h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-etmos-gold bg-opacity-10 text-etmos-gold'
                      : 'text-gray-300 hover:bg-etmos-gold hover:bg-opacity-10 hover:text-etmos-gold'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User menu */}
          <div className="p-4 border-t border-etmos-gold border-opacity-20">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-etmos-gold bg-opacity-20 flex items-center justify-center">
                  <span className="text-etmos-gold font-medium">
                    {user?.displayName?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-300">
                  {user?.displayName}
                </p>
                <p className="text-xs text-gray-400">
                  {user?.role === 'master' ? 'Mestre' : 'Jogador'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-4 w-full btn-secondary text-sm"
            >
              Sair
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
} 