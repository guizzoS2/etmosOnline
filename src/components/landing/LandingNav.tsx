import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function LandingNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = Boolean((user as { isAdmin?: boolean } | null)?.isAdmin);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[90%] max-w-5xl -translate-x-1/2 rounded-full border border-lilac/20 bg-[#0D0B14] shadow-2xl">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
        <Link
          to="/"
          className="playfair-display flex-shrink-0 text-lg font-bold tracking-wide text-soft-white sm:text-xl"
        >
          Etmos RPG
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 md:flex"
          aria-label="Navegação principal"
        >
          <a
            href="#features"
            className="inter text-sm font-medium text-soft-white transition-colors duration-200 hover:text-gold"
          >
            Recursos
          </a>
          <a
            href="#tools"
            className="inter text-sm font-medium text-soft-white transition-colors duration-200 hover:text-gold"
          >
            Ferramentas
          </a>
          <a
            href="#demo"
            className="inter text-sm font-medium text-soft-white transition-colors duration-200 hover:text-gold"
          >
            Sobre
          </a>
        </nav>

        <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <Link
                to={isAdmin ? '/admin/overview' : '/dashboard'}
                className="inter rounded-full bg-gold px-3 py-1.5 text-sm font-bold text-deep-purple transition-colors hover:bg-lilac sm:px-5 sm:py-2"
              >
                {isAdmin ? 'Acessar Painel' : 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inter rounded-full border border-lilac/40 bg-[#1A1625] px-3 py-1.5 text-sm font-bold text-soft-white transition-colors hover:border-gold hover:text-gold sm:px-4 sm:py-2"
              >
                Desconectar
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inter rounded-full border border-lilac/40 bg-[#1A1625] px-3 py-1.5 text-sm font-bold text-soft-white transition-colors hover:border-gold hover:text-gold sm:px-4 sm:py-2"
              >
                Entrar
              </Link>
              <Link
                to="/register"
                className="inter rounded-full bg-gold px-3 py-1.5 text-sm font-bold text-deep-purple transition-colors hover:bg-lilac sm:px-5 sm:py-2"
              >
                Criar Conta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
