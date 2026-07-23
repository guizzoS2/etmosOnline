import { useState } from 'react';

const BLANK_PARTICLE = '/img/particulas/Particular%20em%20Branco.png';

type FlipItem = {
  title: string;
  description: string;
};

const items: FlipItem[] = [
  {
    title: 'Gerencie Campanhas',
    description:
      'Convide jogadores, organize sessões e acompanhe o progresso da sua história. Ferramentas para mestres e grupos online.',
  },
  {
    title: 'Crie Personagens',
    description:
      'Desenvolva personagens complexos com fichas detalhadas e personalizáveis, prontas para a mesa.',
  },
  {
    title: 'Jogue em Tempo Real',
    description:
      'Use nosso chat integrado e rolador de dados para sessões online fluidas, sem sair da plataforma.',
  },
];

function FlipCard({ title, description }: FlipItem) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flip-perspective h-80 w-full sm:h-[22rem]">
      <button
        type="button"
        onClick={() => setFlipped((v) => !v)}
        aria-pressed={flipped}
        aria-label={flipped ? `Fechar: ${title}` : `Abrir detalhes: ${title}`}
        className={`flip-inner relative h-full w-full cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
          flipped ? 'is-flipped' : ''
        }`}
      >
        {/* Frente — fundo claro → texto escuro */}
        <div className="flip-face absolute inset-0 flex flex-col overflow-hidden rounded-xl shadow-xl">
          <img
            src={BLANK_PARTICLE}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="relative z-10 mt-auto flex min-h-[40%] flex-col justify-end px-4 pb-6 pt-10 sm:px-5">
            <h3 className="playfair-display text-center text-xl font-bold leading-snug text-deep-purple sm:text-2xl">
              {title}
            </h3>
            <p className="inter mt-2 text-center text-xs font-medium text-[#0D0B14]/70">
              Clique para virar
            </p>
          </div>
        </div>

        {/* Verso — fundo escuro → texto claro/lilás */}
        <div className="flip-face flip-face-back absolute inset-0 flex flex-col items-center justify-center rounded-xl border-2 border-lilac/30 bg-[#1A1625] px-5 py-6 shadow-xl sm:px-6">
          <h3 className="playfair-display mb-3 text-center text-lg font-bold text-gold sm:text-xl">
            {title}
          </h3>
          <p className="inter text-center text-sm leading-relaxed text-lilac sm:text-base">
            {description}
          </p>
          <p className="inter mt-4 text-center text-xs text-soft-white/60">Clique para voltar</p>
        </div>
      </button>
    </div>
  );
}

export default function LandingFlipCards() {
  return (
    <section id="features" className="border-b border-lilac/20 bg-[#0D0B14] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <h2 className="playfair-display text-3xl font-bold text-gold md:text-4xl">
            Tudo que você precisa para sua aventura
          </h2>
          <p className="inter mx-auto mt-3 max-w-2xl text-base text-soft-white/80 sm:text-lg">
            Ferramentas intuitivas para Mestres e Jogadores, focadas na imersão e na narrativa.
            Clique nas cartas para revelar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map((item) => (
            <FlipCard key={item.title} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
