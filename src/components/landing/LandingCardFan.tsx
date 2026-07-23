import { useCallback, useState } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { magicCardsData } from '../../lib/magicCardsData';

type FanCard = {
  id: string;
  label: string;
  src: string;
  rotate: string;
  z: string;
};

const LAYOUT = [
  { label: 'Função', rotate: '-rotate-6', z: 'z-10' },
  { label: 'Objeto', rotate: 'rotate-0', z: 'z-20' },
  { label: 'Característica', rotate: 'rotate-6', z: 'z-10' },
] as const;

const FUNCAO_IDS = magicCardsData.funcoes.map((c) => c.id);
const OBJETO_IDS = magicCardsData.objetos.map((c) => c.id);
/** Só partículas com PNG em /img/particulas/caracteristica/ */
const CARACT_IDS = magicCardsData.caracteristicas
  .map((c) => c.id)
  .filter((id) => id !== 'radiacao' && id !== 'sangue');

function pickRandomId(ids: string[]): string {
  return ids[Math.floor(Math.random() * ids.length)];
}

function buildFanCards(): FanCard[] {
  const funcaoId = pickRandomId(FUNCAO_IDS);
  const objetoId = pickRandomId(OBJETO_IDS);
  const caractId = pickRandomId(CARACT_IDS);

  const sources = [
    `/img/particulas/funcoe/${funcaoId}.png`,
    `/img/particulas/objeto/${objetoId}.png`,
    `/img/particulas/caracteristica/${caractId}.png`,
  ];
  const ids = [funcaoId, objetoId, caractId];

  return LAYOUT.map((slot, i) => ({
    id: ids[i],
    label: slot.label,
    src: sources[i],
    rotate: slot.rotate,
    z: slot.z,
  }));
}

/** Mesa de Cartas em leque — Função → Objeto → Característica (embaralhável). */
export default function LandingCardFan() {
  const [currentCards, setCurrentCards] = useState<FanCard[]>(() => buildFanCards());
  const [dealKey, setDealKey] = useState(0);

  const reshuffle = useCallback(() => {
    setCurrentCards(buildFanCards());
    setDealKey((k) => k + 1);
  }, []);

  return (
    <div className="relative flex h-full max-h-[min(560px,75dvh)] min-h-[320px] w-full flex-col items-center justify-center rounded-xl border-2 border-gold/30 bg-[#110E1B] px-4 py-4 sm:min-h-[380px] sm:px-6 sm:py-5">
      <p className="playfair-display mb-0.5 text-xs font-bold uppercase tracking-[0.2em] text-soft-white">
        Mesa de Cartas
      </p>
      <h3 className="playfair-display mb-2 text-center text-lg font-bold text-gold sm:mb-3 sm:text-xl">
        Combine partículas e invoque magia
      </h3>

      <div className="relative flex h-64 w-full max-w-lg items-end justify-center sm:h-72">
        <div key={dealKey} className="flex items-end -space-x-8 sm:-space-x-10">
          {currentCards.map((card) => (
            <article
              key={`${card.label}-${card.id}`}
              className={`group relative ${card.z} ${card.rotate} origin-bottom w-32 shrink-0 overflow-hidden rounded-lg bg-[#1A1625] shadow-xl ring-2 ring-lilac/40 transition-all duration-300 ease-out hover:z-40 hover:-translate-y-5 hover:rotate-0 hover:ring-gold/60 hover:shadow-2xl sm:w-40`}
            >
              <img
                src={card.src}
                alt={`${card.label}: ${card.id}`}
                className="aspect-[3/4] w-full object-cover object-center"
              />
            </article>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={reshuffle}
        aria-label="Embaralhar novas cartas"
        title="Novas cartas"
        className="absolute bottom-2 right-2 inline-flex items-center justify-center rounded-md border border-lilac/30 bg-[#1A1625] p-2.5 text-lilac transition-colors hover:border-gold/50 hover:text-gold"
      >
        <FiRefreshCw size={18} />
      </button>
    </div>
  );
}
