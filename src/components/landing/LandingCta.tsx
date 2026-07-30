import { Link } from 'react-router-dom';
import type { User } from '../../types';
import mesaEncantamento from '../../assets/mesa-de-encantamento-1-1.png.webp';

type LandingCtaProps = {
  user: User | null;
};

export default function LandingCta({ user }: LandingCtaProps) {
  return (
    <section className="relative overflow-hidden bg-[#110E1B] px-4 py-12 sm:py-14">
      <img
        src={mesaEncantamento}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center opacity-40"
      />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#110E1B] via-transparent to-[#110E1B]/40" />

      <div className="relative z-10 mx-auto max-w-7xl rounded-xl border-2 border-gold/30 bg-deep-purple px-6 py-10 text-center sm:px-10 sm:py-12">
          <h2 className="playfair-display text-3xl font-bold text-soft-white md:text-4xl">
            Pronto para começar sua jornada?
          </h2>
          <p className="inter mx-auto mt-3 max-w-2xl text-base text-lilac sm:text-lg">
            Entre no universo de Etmos e organize suas campanhas com ferramentas feitas para a mesa.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            {user ? (
              <Link
                to={(user as { isAdmin?: boolean }).isAdmin ? '/admin/overview' : '/dashboard'}
                className="inter rounded-md bg-gold px-8 py-3 font-bold text-deep-purple transition-colors hover:bg-lilac"
              >
                {(user as { isAdmin?: boolean }).isAdmin
                  ? 'Acessar Painel'
                  : 'Acessar Dashboard'}
              </Link>
            ) : (
              <Link
                to="/register"
                className="inter rounded-md bg-gold px-8 py-3 font-bold text-deep-purple transition-colors hover:bg-lilac"
              >
                Criar Conta
              </Link>
            )}
            <Link
              to="https://baldegalactico.com.br/jogo/etmos/"
              className="inter rounded-md border-2 border-lilac bg-[#0D0B14] px-8 py-3 font-bold text-soft-white transition-colors hover:border-gold hover:text-gold"
            >
              Saber Mais →
            </Link>
          </div>
      </div>
    </section>
  );
}
