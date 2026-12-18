import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiEyeOff, FiGrid } from 'react-icons/fi';
import D6Icon from '../icons/D6Icon';

type Attribute = { label: string; value: number };

type SheetRollDockProps = {
  attributes: Attribute[];
  onRoll: (value: number, label: string) => void;
  /** The table this character sits at: the way back to it, in thumb reach. */
  campaign?: { id: string; name: string } | null;
  /** In a campaign: who sees the rolls (the same choice as the Atributos panel). */
  rollVisibility?: { isPublic: boolean; privateLabel: string; onToggle: () => void };
};

/** Matches the dock's `sm:hidden`: the roll result floats above it only while it shows. */
const PHONE_QUERY = '(max-width: 639px)';

/**
 * Phone only: the three rolls and the way back to the table, fixed at the
 * bottom so a roll never needs a scroll past the header and the bars.
 */
export default function SheetRollDock({
  attributes,
  onRoll,
  campaign = null,
  rollVisibility,
}: SheetRollDockProps) {
  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const root = document.documentElement;
    const apply = () => {
      if (query.matches) root.style.setProperty('--floating-stack-offset', '4.75rem');
      else root.style.removeProperty('--floating-stack-offset');
    };
    apply();
    query.addEventListener('change', apply);
    return () => {
      query.removeEventListener('change', apply);
      root.style.removeProperty('--floating-stack-offset');
    };
  }, []);

  const secret = Boolean(rollVisibility && !rollVisibility.isPublic);

  return (
    <nav
      aria-label="Rolagens da ficha"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-lilac/20 bg-[#0D0B14] px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] sm:hidden"
    >
      <div className="flex items-stretch gap-1.5">
        {campaign ? (
          <Link
            to={`/campaigns/${campaign.id}`}
            aria-label={`Voltar à mesa: ${campaign.name}`}
            className="inter flex min-h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-lilac/30 text-xs font-semibold text-soft-white transition-colors active:bg-[#1A1625]"
          >
            <FiGrid size={18} aria-hidden />
            Mesa
          </Link>
        ) : null}

        {attributes.map(({ label, value }) => {
          const modifier = value >= 0 ? `+${value}` : `${value}`;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onRoll(value, label)}
              aria-label={`Rolar ${label}${secret ? ' em segredo' : ''}, 2d6${modifier}`}
              className="inter flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-lg bg-gold px-1 text-deep-purple transition-colors active:bg-gold/80"
            >
              <span className="flex items-center gap-1 text-sm font-semibold">
                {secret ? <FiEyeOff size={14} aria-hidden /> : <D6Icon size={14} />}
                {label}
              </span>
              <span className="text-xs tabular-nums opacity-80">2d6{modifier}</span>
            </button>
          );
        })}

        {rollVisibility ? (
          <button
            type="button"
            onClick={rollVisibility.onToggle}
            aria-label={`Quem vê as rolagens: ${
              rollVisibility.isPublic ? 'todos' : rollVisibility.privateLabel.toLowerCase()
            }. Trocar.`}
            className={`inter flex min-h-14 w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border px-1 text-center text-xs font-semibold leading-tight transition-colors active:bg-[#1A1625] ${
              rollVisibility.isPublic
                ? 'border-lilac/30 text-soft-white'
                : 'border-lilac text-lilac'
            }`}
          >
            {rollVisibility.isPublic ? (
              <FiEye size={18} aria-hidden />
            ) : (
              <FiEyeOff size={18} aria-hidden />
            )}
            {rollVisibility.isPublic ? 'Todos veem' : rollVisibility.privateLabel}
          </button>
        ) : null}
      </div>
    </nav>
  );
}
