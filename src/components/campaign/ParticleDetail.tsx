import { FiArrowLeft, FiArrowRight, FiChevronRight, FiTrash2 } from 'react-icons/fi';
import Modal from '../Modal';
import type { MagicCard } from '../../types';
import { particleImageMap } from './particleImages';

/** What each kind of particle brings to a spell, read as Função → Objeto → Característica. */
const ROLE: Record<string, string> = {
  Função: 'O que o feitiço faz.',
  Objeto: 'Sobre o que o feitiço age.',
  Característica: 'A natureza do efeito.',
  Complemento: 'Ajusta a forma, o tamanho ou o sentido do feitiço.',
};

type ParticleDetailProps = {
  cards: MagicCard[];
  index: number;
  /** Whose seat ("Mestre", a character's name). */
  seat: string;
  canReorder: boolean;
  canRemove: boolean;
  onMove: (toIndex: number) => void;
  onRemove: () => void;
  onClose: () => void;
};

const actionClass =
  'inter inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';

/** One particle on the table, opened: what it is, where it sits in the spell, and what to do with it. */
export default function ParticleDetail({
  cards,
  index,
  seat,
  canReorder,
  canRemove,
  onMove,
  onRemove,
  onClose,
}: ParticleDetailProps) {
  const card = cards[index];
  if (!card) return null;
  const role = ROLE[card.category];

  return (
    <Modal isOpen onClose={onClose} title={card.name}>
      <div className="flex gap-4">
        <div
          aria-hidden
          className="h-36 w-24 shrink-0 rounded-lg bg-cover bg-center shadow-lg"
          style={{ backgroundImage: `url(${particleImageMap[card.id]})` }}
        />
        <dl className="inter min-w-0 space-y-2 text-sm">
          <div>
            <dt className="text-gray-400">Tipo</dt>
            <dd className="font-semibold text-soft-white">{card.category}</dd>
            {role ? <dd className="text-gray-300">{role}</dd> : null}
          </div>
          <div>
            <dt className="text-gray-400">Sigla</dt>
            <dd className="font-semibold text-soft-white">{card.abbr}</dd>
          </div>
          {card.requiredLevel ? (
            <div>
              <dt className="text-gray-400">Nível</dt>
              <dd className="text-soft-white">A partir do nível {card.requiredLevel}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="inter mt-5 rounded-lg border border-lilac/15 bg-[#0D0B14] p-3 text-sm">
        <p className="text-gray-400">Diante {seat === 'Mestre' ? 'do Mestre' : `de ${seat}`}</p>
        <ol className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {cards.map((c, i) => (
            <li key={`${c.id}-${i}`} className="inline-flex items-center gap-1.5">
              {i > 0 ? <FiChevronRight size={14} aria-hidden className="text-lilac/70" /> : null}
              <span
                aria-current={i === index ? 'true' : undefined}
                className={i === index ? 'font-semibold text-gold' : 'text-gray-300'}
              >
                {c.name}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {canReorder && cards.length > 1 ? (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onMove(index - 1)}
            disabled={index === 0}
            className={`${actionClass} border-lilac/30 text-soft-white hover:border-lilac/70`}
          >
            <FiArrowLeft size={16} aria-hidden />
            Antes
          </button>
          <button
            type="button"
            onClick={() => onMove(index + 1)}
            disabled={index === cards.length - 1}
            className={`${actionClass} border-lilac/30 text-soft-white hover:border-lilac/70`}
          >
            Depois
            <FiArrowRight size={16} aria-hidden />
          </button>
        </div>
      ) : null}

      {canRemove ? (
        <button
          type="button"
          onClick={onRemove}
          className={`${actionClass} mt-2 w-full border-red-400/40 text-red-300 hover:bg-red-500/10`}
        >
          <FiTrash2 size={16} aria-hidden />
          Tirar da mesa
        </button>
      ) : null}
    </Modal>
  );
}
