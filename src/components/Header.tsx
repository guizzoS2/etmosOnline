import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { migrateAvatarPath } from '../utils/avatarUtils';
import { FiUser } from 'react-icons/fi';

export default function Header() {
    const { user } = useAuth();
    const location = useLocation();

    const navLinks = [
        { name: 'Home', href: '/' },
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

                {/* Right side */}
                <div className="flex items-center space-x-6">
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
                    </div>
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
            </div>
        </nav>
    );
} 