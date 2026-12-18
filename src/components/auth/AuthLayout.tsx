import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import chibamba from '../../assets/chibamba.png';

type AuthLayoutProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export const authInputClass =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] py-3 pl-11 pr-4 text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:cursor-not-allowed disabled:opacity-60';

export const authInputClassWithToggle =
  'inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] py-3 pl-11 pr-12 text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:cursor-not-allowed disabled:opacity-60';

export const authLabelClass = 'inter mb-2 block text-sm font-semibold text-lilac';

export const authPrimaryBtnClass =
  'inter w-full rounded-lg bg-lilac px-6 py-3 text-center font-semibold text-deep-purple transition-colors hover:bg-gold disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500';

export const authLinkClass =
  'inter text-sm font-medium text-lilac transition-colors hover:text-gold';

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="inter relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-10">
      <img
        src={chibamba}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[#0D0B14]/80" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            to="/"
            className="playfair-display text-sm font-bold uppercase tracking-[0.2em] text-lilac transition-colors hover:text-gold"
          >
            Etmos Online
          </Link>
          <h1 className="playfair-display mt-3 text-3xl font-bold text-soft-white sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="inter mt-2 text-sm text-lilac sm:text-base">{subtitle}</p>
          ) : null}
        </div>

        <div className="rounded-2xl border border-gold/20 bg-[#110E1B] p-6 shadow-2xl sm:p-8">
          {children}
        </div>

        <p className="inter mt-6 text-center text-xs text-gray-500">
          Etmos é um produto da editora Balde Galáctico e seus respectivos criadores.
          <br />
          EtmosOnline is unofficial Fan Content. &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
