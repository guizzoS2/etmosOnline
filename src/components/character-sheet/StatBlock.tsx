import { FiMinus, FiPlus, FiDribbble } from 'react-icons/fi';
import { sheetIconBtnClass, sheetLabelClass } from './sheetClasses';

type StatBlockProps = {
  label: string;
  value: number | string;
  onDecrement?: () => void;
  onIncrement?: () => void;
  onRoll?: () => void;
  editable?: boolean;
  highlight?: boolean;
};

export default function StatBlock({
  label,
  value,
  onDecrement,
  onIncrement,
  onRoll,
  editable = false,
  highlight = false,
}: StatBlockProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-lilac/20 bg-[#1A1625] p-4">
      <span className={sheetLabelClass}>{label}</span>
      <div className="flex items-center justify-between gap-2">
        {editable && onDecrement ? (
          <button
            type="button"
            onClick={onDecrement}
            className={sheetIconBtnClass}
            aria-label={`Diminuir ${label}`}
          >
            <FiMinus size={14} />
          </button>
        ) : (
          <span className="w-8" aria-hidden />
        )}

        <span
          className={`playfair-display min-w-[2.5rem] text-center text-3xl font-bold tabular-nums ${
            highlight ? 'text-gold' : 'text-soft-white'
          }`}
        >
          {value}
        </span>

        {editable && onIncrement ? (
          <button
            type="button"
            onClick={onIncrement}
            className={sheetIconBtnClass}
            aria-label={`Aumentar ${label}`}
          >
            <FiPlus size={14} />
          </button>
        ) : (
          <span className="w-8" aria-hidden />
        )}
      </div>

      {onRoll ? (
        <button
          type="button"
          onClick={onRoll}
          className="inter mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-lilac/30 bg-[#0D0B14] px-2 py-1.5 text-xs font-semibold text-lilac transition-colors hover:border-gold hover:text-gold"
          title={`Rolar ${label}`}
        >
          <FiDribbble size={14} />
          2d6+{value}
        </button>
      ) : null}
    </div>
  );
}
