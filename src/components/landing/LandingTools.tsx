import LandingDicePreview from './LandingDicePreview';
import LandingChatPreview from './LandingChatPreview';
import mesaEncantamento from '../../assets/mesa-de-encantamento-1-1.png.webp';

/** Seção secundária — demos de ferramentas (dados + chat), isolada do Hero. */
export default function LandingTools() {
  return (
    <section
      id="tools"
      className="relative overflow-hidden border-b border-lilac/20 bg-[#110E1B] px-4 py-12 sm:py-16"
    >
      <img
        src={mesaEncantamento}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center opacity-40"
      />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#110E1B] via-transparent to-[#110E1B]/40" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-8 max-w-3xl">
          <h2 className="playfair-display text-3xl font-bold text-gold md:text-4xl">
            Ferramentas de Mesa
          </h2>
          <p className="inter mt-3 text-base text-gray-300 sm:text-lg">
            Recursos em ação — teste o rola-dados e veja como o chat de sessão aparece na mesa.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          <div className="min-h-[340px]">
            <LandingDicePreview />
          </div>
          <div className="min-h-[340px]">
            <LandingChatPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
