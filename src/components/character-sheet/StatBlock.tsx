import { FiEyeOff, FiMinus, FiPlus } from 'react-icons/fi';
import D6Icon from '../icons/D6Icon';
import { sheetLabelClass } from './sheetClasses';

type StatBlockProps = {
  label: string;
  value: number;
  onDecrement?: () => void;
  onIncrement?: () => void;
  onRoll?: () => void;
  /** Shows the ± steppers; off during play so a stray tap can't change the stat. */
  editable?: boolean;
  /** The roll goes out private (a remembered choice): the button shows it. */
  secret?: boolean;
};

const stepperClass =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-lilac/40 bg-[#0D0B14] text-soft-white transition-colors hover:border-gold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac';

export default function StatBlock({
  label,
  value,
  onDecrement,
  onIncrement,
  onRoll,
  editable = false,
  secret = false,
}: StatBlockProps) {
  const modifier = value >= 0 ? `+${value}` : `${value}`;

  return (
    <div
      className={`flex gap-3 rounded-xl border bg-[#1A1625] p-3 transition-colors sm:p-4 ${
        editable
          ? 'flex-col border-gold/40'
          : 'items-center border-lilac/20 sm:flex-col sm:items-stretch'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        {editable && onDecrement ? (
          <button
            type="button"
            onClick={onDecrement}
            className={stepperClass}
            aria-label={`Diminuir ${label}`}
          >
            <FiMinus size={16} />
          </button>
        ) : null}

        <div
          className={`flex min-w-0 flex-1 items-baseline gap-3 ${
            editable ? 'justify-center' : 'min-w-[5.5rem]'
          }`}
        >
          <span className={sheetLabelClass}>{label}</span>
          <span className="playfair-display text-3xl font-bold tabular-nums text-gold">{value}</span>
        </div>

        {editable && onIncrement ? (
          <button
            type="button"
            onClick={onIncrement}
            className={stepperClass}
            aria-label={`Aumentar ${label}`}
          >
            <FiPlus size={16} />
          </button>
        ) : null}
      </div>

      {onRoll && !editable ? (
        <button
          type="button"
          onClick={onRoll}
          className="inter inline-flex min-h-11 w-auto flex-1 items-center sm:w-full justify-center gap-2 rounded-lg bg-gold px-3 text-sm font-semibold text-deep-purple transition-colors active:bg-gold/80 [@media(hover:hover)]:hover:bg-lilac focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac"
        >
          {secret ? <FiEyeOff size={18} aria-hidden /> : <D6Icon size={18} />}
          <span>
            Rolar {label}
            {secret ? <span className="sr-only"> em segredo</span> : null}
            <span className="font-normal opacity-80"> · 2d6{modifier}</span>
          </span>
        </button>
      ) : null}
    </div>
  );
}
