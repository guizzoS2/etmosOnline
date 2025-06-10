import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiLogOut, FiChevronLeft, FiSettings } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { migrateAvatarPath } from '../utils/avatarUtils';

interface HeaderProps {
  title?: string;
  backButtonLink?: string;
  showSettings?: boolean;
  settingsLink?: string;
  customActions?: React.ReactNode;
}

export default function Header({
  title,
  backButtonLink,
  showSettings = false,
  settingsLink,
  customActions
}: HeaderProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check if we're on profile page
  const isProfilePage = location.pathname === '/profile';
  
  // Check if we should show mobile back button (all pages except home and dashboard)
  const shouldShowMobileBack = location.pathname !== '/' && location.pathname !== '/dashboard';
  
  // Check if we should hide title on mobile (campaign and character pages)
  const shouldHideMobileTitle = location.pathname.includes('/campaigns/') || location.pathname.includes('/characters/');

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Dashboard', href: '/dashboard' },
  ];

  const handleMobileBack = () => {
    // Smart navigation based on current page
    if (backButtonLink) {
      // Use provided back link if available
      navigate(backButtonLink);
    } else if (location.pathname.includes('/characters/')) {
      // Character sheet pages → try to determine origin
      const referrer = document.referrer;
      if (referrer.includes('/campaigns/')) {
        // Came from campaign, try to extract campaign ID
        const campaignMatch = referrer.match(/\/campaigns\/([^\/]+)/);
        if (campaignMatch) {
          navigate(`/campaigns/${campaignMatch[1]}`);
        } else {
          navigate('/dashboard');
        }
      } else if (referrer.includes('/dashboard')) {
        navigate('/dashboard');
      } else {
        navigate('/dashboard');
      }
    } else if (location.pathname.includes('/campaigns/') && location.pathname.includes('/manage')) {
      // Campaign management → campaign page
      const campaignId = location.pathname.split('/campaigns/')[1]?.split('/')[0];
      if (campaignId) {
        navigate(`/campaigns/${campaignId}`);
      } else {
        navigate('/dashboard');
      }
    } else if (location.pathname.includes('/campaigns/') && location.pathname.includes('/owner')) {
      // Campaign owner page → go to campaign page
      const campaignId = location.pathname.split('/campaigns/')[1]?.split('/')[0];
      if (campaignId) {
        navigate(`/campaigns/${campaignId}`);
      } else {
        navigate('/dashboard');
      }
    } else if (location.pathname.includes('/campaigns/')) {
      // Campaign pages → dashboard
      navigate('/dashboard');
    } else if (location.pathname.includes('/profile')) {
      // Profile pages → dashboard
      navigate('/dashboard');
    } else {
      // Default fallback
      navigate(-1);
    }
  };

  return (
    <>
      <header className="fixed w-full z-50 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center nav-safe">
          {/* Left section - Mobile Back Button or Logo */}
          <div className="flex items-center gap-4">
            {/* Mobile Back Button - shows on all pages except home/dashboard */}
            {shouldShowMobileBack && (
              <button 
                onClick={handleMobileBack}
                className="md:hidden flex items-center gap-2 text-etmos-gold hover:text-etmos-gold/80 transition p-1"
              >
                <FiChevronLeft size={24} />
              </button>
            )}
            
            <Link to="/" className="text-xl md:text-2xl font-cinzel font-bold text-etmos-gold tracking-wide hover:opacity-90 transition">
              Etmos RPG
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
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

          {/* Center section - Page Title (Mobile, but not for campaign/character pages) */}
          {title && !shouldHideMobileTitle && (
            <div className="flex-1 text-center md:hidden">
              <h1 className="text-lg font-bold text-etmos-gold truncate px-4">{title}</h1>
            </div>
          )}

          {/* Right section - Title, Actions, and User Menu */}
          <div className="flex items-center gap-4">
            {/* Desktop Page Title */}
            {title && !isProfilePage && (
              <h1 className="hidden md:block text-xl font-bold text-etmos-gold">{title}</h1>
            )}

            {/* Settings Button */}
            {showSettings && settingsLink && (
              <Link
                to={settingsLink}
                className="p-2 text-etmos-gold hover:text-etmos-gold/80 transition"
              >
                <FiSettings size={20} />
              </Link>
            )}

            {/* Custom Actions */}
            {customActions}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-etmos-gold hover:text-etmos-gold/80 transition z-[10000] relative"
            >
              {isMobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>

            {/* Desktop User Menu - Profile Photo Only */}
            {user && (
              <div className="hidden md:flex items-center gap-3">
                <Link 
                  to="/profile"
                  className="flex items-center p-1 text-etmos-gold hover:text-etmos-gold/80 transition"
                >
                  {migrateAvatarPath(user.photoURL) ? (
                    <img 
                      src={migrateAvatarPath(user.photoURL)} 
                      alt="Profile" 
                      className="w-10 h-10 rounded-full border-2 border-etmos-gold hover:border-etmos-gold/80 transition"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full border-2 border-etmos-gold bg-etmos-dark flex items-center justify-center">
                      <FiUser size={20} />
                    </div>
                  )}
                </Link>
                <button 
                  onClick={logout}
                  className="p-2 text-red-400 hover:text-red-300 transition"
                  title="Sair"
                >
                  <FiLogOut size={18} />
                </button>
              </div>
            )}

            {/* Login/Register for non-authenticated users */}
            {!user && (
              <div className="hidden md:flex items-center gap-3">
                <Link 
                  to="/login"
                  className="px-4 py-2 text-etmos-gold hover:text-etmos-gold/80 transition"
                >
                  Entrar
                </Link>
                <Link 
                  to="/register"
                  className="px-4 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold hover:bg-opacity-90 transition"
                >
                  Registrar
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu - Rebuilt with proper layering hierarchy */}
      {isMobileMenuOpen && (
        <>
          {/* Full-screen black overlay - Highest priority backdrop */}
          <div 
            className="md:hidden fixed inset-0 bg-black/50 z-[9998] transition-opacity duration-300"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          
          {/* Mobile Dropdown Menu - Highest z-index, always on top */}
          <div className="md:hidden fixed inset-x-0 z-[9999]" style={{ top: 'calc(4rem + var(--safe-area-inset-top))' }}>
            <nav className="bg-gradient-to-br from-etmos-dark/98 to-etmos-purple/95 backdrop-blur-xl shadow-2xl border-b border-etmos-gold/40 transform transition-all duration-300 ease-out font-cinzel">
              <div className="flex flex-col p-6 space-y-4 border-t-2 border-etmos-gold/30 pl-safe pr-safe">
                {/* Navigation Links */}
                <div className="space-y-3">
                  {navigation.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block text-xl font-semibold transition-all duration-200 px-4 py-3 rounded-lg transform hover:scale-[1.02] ${
                          isActive
                            ? 'text-etmos-gold bg-etmos-gold/25 border-2 border-etmos-gold/50 shadow-lg shadow-etmos-gold/20'
                            : 'text-gray-100 hover:text-etmos-gold hover:bg-etmos-gold/15 hover:shadow-md border-2 border-transparent hover:border-etmos-gold/30'
                        }`}
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                </div>

                {/* User Profile Section */}
                {user && (
                  <div className="border-t-2 border-etmos-gold/40 pt-4">
                    <Link 
                      to="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 text-lg text-etmos-gold px-4 py-3 rounded-lg hover:bg-etmos-gold/15 transition-all duration-200 hover:scale-[1.02] hover:shadow-md w-full border-2 border-transparent hover:border-etmos-gold/30"
                    >
                      {migrateAvatarPath(user.photoURL) ? (
                        <img 
                          src={migrateAvatarPath(user.photoURL)} 
                          alt="Profile" 
                          className="w-10 h-10 rounded-full border-2 border-etmos-gold"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full border-2 border-etmos-gold bg-etmos-dark flex items-center justify-center">
                          <FiUser size={20} />
                        </div>
                      )}
                      <span className="font-semibold">{user.displayName || 'Perfil'}</span>
                    </Link>
                    
                    {/* Logout Button */}
                    <button
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-3 text-lg text-red-400 px-4 py-3 rounded-lg hover:bg-red-500/15 transition-all duration-200 hover:scale-[1.02] hover:shadow-md w-full mt-2 border-2 border-transparent hover:border-red-400/30"
                    >
                      <FiLogOut size={20} />
                      <span className="font-semibold">Sair</span>
                    </button>
                  </div>
                )}

                {/* Auth Section for non-authenticated users */}
                {!user && (
                  <div className="border-t-2 border-etmos-gold/40 pt-4 space-y-3">
                    <Link 
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-lg text-etmos-gold px-4 py-3 rounded-lg hover:bg-etmos-gold/15 transition-all duration-200 hover:scale-[1.02] hover:shadow-md border-2 border-transparent hover:border-etmos-gold/30"
                    >
                      Entrar
                    </Link>
                    <Link 
                      to="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-3 bg-gradient-to-r from-etmos-gold to-yellow-500 text-etmos-dark rounded-lg font-bold text-center hover:from-yellow-500 hover:to-etmos-gold transition-all duration-200 hover:scale-[1.02] hover:shadow-lg shadow-etmos-gold/25"
                    >
                      Registrar
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </>
      )}

      {/* CSS for slide-in animation */}
      <style>{`
        @keyframes slideInFromTop {
          0% {
            transform: translateY(-20px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
} 