import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { migrateAvatarPath } from '../utils/avatarUtils';
import { FiUser, FiMenu, FiX } from 'react-icons/fi';

export default function Header() {
    const { user } = useAuth();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navLinks = [
        { name: 'Dashboard', href: '/dashboard' },
        { name: 'Bestiário', href: '/bestiary' },
    ];

    return (
        <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
            <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center px-4 sm:px-6 lg:px-8 h-16">
                {/* Left side */}
                <div className="flex-shrink-0">
                    <Link to="/dashboard" className="text-xl font-bold text-white playfair-display">
                        Etmos RPG
                    </Link>
                </div>

                {/* Right side container */}
                <div className="flex items-center">
                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center space-x-6">
                        {navLinks.map(link => {
                            const isActive = location.pathname === link.href;
                            return (
                                <Link 
                                    key={link.name} 
                                    to={link.href} 
                                    className={`transition-colors text-sm font-medium ${isActive ? 'text-white' : 'text-gray-300 hover:text-white'}`}
                                >
                                    {link.name}
                                </Link>
                            )
                        })}
                        {user && (
                            <Link to="/profile">
                                {migrateAvatarPath(user.photoURL) ? (
                                    <img
                                        src={migrateAvatarPath(user.photoURL)}
                                        alt="User Avatar"
                                        className="w-8 h-8 rounded-full cursor-pointer"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#8A63D2] flex items-center justify-center cursor-pointer hover:bg-[#7B58BC] transition-colors">
                                        <FiUser className="text-white" size={16} />
                                    </div>
                                )}
                            </Link>
                        )}
                    </div>
                    
                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                            <span className="sr-only">Open main menu</span>
                            {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-[#0D0B14]/95 backdrop-blur-xl absolute top-16 left-0 w-full">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map(link => {
                            const isActive = location.pathname === link.href;
                            return (
                                <Link
                                    key={link.name}
                                    to={link.href}
                                    onClick={() => setIsMenuOpen(false)}
                                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${isActive ? 'bg-[#8A63D2] text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                                >
                                    {link.name}
                                </Link>
                            )
                        })}
                         {user && (
                            <Link 
                                to="/profile"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-3 rounded-md text-base font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-colors border-t border-white/10 mt-2 pt-3"
                            >
                                {migrateAvatarPath(user.photoURL) ? (
                                    <img src={migrateAvatarPath(user.photoURL)} alt="User Avatar" className="w-8 h-8 rounded-full"/>
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#8A63D2] flex items-center justify-center">
                                        <FiUser className="text-white" size={16} />
                                    </div>
                                )}
                                <span>Ver Perfil</span>
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
} 