import { Link } from 'react-router-dom';
import type { User } from '../../types';
import LandingCardFan from './LandingCardFan';
import chibamba from '../../assets/chibamba.png';

type LandingHeroProps = {
  user: User | null;
};

export default function LandingHero({ user }: LandingHeroProps) {
  return (
    <section className="relative flex min-h-[100dvh] flex-col overflow-hidden border-b border-lilac/20 bg-[#0D0B14] px-4 pb-8 pt-28">
      <img
        src={chibamba}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center opacity-40"
      />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0D0B14] via-transparent to-[#0D0B14]/40" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="flex flex-col justify-center text-center lg:text-left">
          <p className="inter mb-3 text-xs font-bold uppercase tracking-[0.2em] text-lilac">
            RPG de mesa online
          </p>
          <h1 className="playfair-display text-4xl font-bold leading-tight text-soft-white sm:text-5xl md:text-6xl">
            Bem-vindo a <span className="text-gold">Etmos</span>
          </h1>
          <p className="inter mx-auto mt-4 max-w-lg text-base leading-relaxed text-gray-300 sm:text-lg lg:mx-0">
            Sua plataforma definitiva para organizar e jogar RPG de mesa com um toque de magia.
          </p>
          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
            {user ? (
              <Link
                to={(user as { isAdmin?: boolean }).isAdmin ? '/admin/overview' : '/dashboard'}
                className="inter rounded-md bg-gold px-8 py-3 text-center font-bold text-deep-purple transition-colors hover:bg-lilac"
              >
                {(user as { isAdmin?: boolean }).isAdmin
                  ? 'Acessar Painel'
                  : 'Acessar Dashboard'}
              </Link>
            ) : (
              <Link
                to="/register"
                className="inter rounded-md bg-gold px-8 py-3 text-center font-bold text-deep-purple transition-colors hover:bg-lilac"
              >
                Criar Conta
              </Link>
            )}
            <Link
              to="https://baldegalactico.com.br/jogo/etmos/"
              className="inter rounded-md border-2 border-lilac bg-[#1A1625] px-8 py-3 text-center font-bold text-soft-white transition-colors hover:border-gold hover:text-gold"
            >
              Saber Mais
            </Link>
          </div>
        </div>

        <div className="flex min-h-0 items-center justify-center">
          <LandingCardFan />
        </div>
      </div>
    </section>
  );
}
