import { FiDroplet, FiMinus, FiPlus, FiSettings, FiZap } from 'react-icons/fi';
import { sheetIconBtnGoldClass, sheetLabelClass, sheetTitleClass } from './sheetClasses';

type ResourceBarProps = {
  type: 'estresse' | 'ferimentos';
  current: number;
  max: number;
  label: string;
  fillClass: string;
  condition?: { text: string; color: string };
  onIncrement: () => void;
  onDecrement: () => void;
  onOpenConfig: () => void;
  isOwner: boolean;
  formulaHint: string;
};

export default function ResourceBar({
  type,
  current,
  max,
  label,
  fillClass,
  condition,
  onIncrement,
  onDecrement,
  onOpenConfig,
  isOwner,
  formulaHint,
}: ResourceBarProps) {
  const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const isOverMax = current > max;
  const isDecrementDisabled = current <= 0;
  const isIncrementDisabled = type === 'ferimentos' && current >= max + 4;

  return (
    <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className={`${sheetTitleClass} flex items-center gap-2`}>
            {type === 'ferimentos' ? (
              <FiDroplet className="text-red-400" aria-hidden />
            ) : (
              <FiZap className="text-yellow-400" aria-hidden />
            )}
            {label}
          </h3>
          {isOwner ? (
            <button
              type="button"
              onClick={onOpenConfig}
              className="-my-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-lilac transition-colors hover:bg-gold/10 hover:text-gold"
              title={`Modificar ${label}`}
              aria-label={`Configurar ${label}`}
            >
              <FiSettings size={16} />
            </button>
          ) : null}
        </div>
        {condition ? (
          <span className={`inter text-sm font-semibold ${condition.color}`}>{condition.text}</span>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        {isOwner ? (
          <button
            type="button"
            onClick={onDecrement}
            className={sheetIconBtnGoldClass}
            disabled={isDecrementDisabled}
            aria-label={`Diminuir ${label}`}
          >
            <FiMinus size={18} />
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="relative h-8 overflow-hidden rounded-lg border border-lilac/30 bg-[#0D0B14]">
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 100 32"
              preserveAspectRatio="none"
              aria-hidden
            >
              <rect
                x="0"
                y="0"
                width={percentage}
                height="32"
                className={`transition-all duration-300 ${fillClass}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className={`inter text-sm font-bold tabular-nums drop-shadow-md ${
                  isOverMax ? 'text-red-200' : 'text-soft-white'
                }`}
              >
                {current}/{max}
                {isOverMax && type === 'estresse' ? (
                  <span className="ml-1 text-red-300">!</span>
                ) : null}
              </span>
            </div>
          </div>
          <p className={`${sheetLabelClass} mt-2 text-center normal-case tracking-normal text-gray-500`}>
            {formulaHint}
          </p>
        </div>

        {isOwner ? (
          <button
            type="button"
            onClick={onIncrement}
            className={sheetIconBtnGoldClass}
            disabled={isIncrementDisabled}
            aria-label={`Aumentar ${label}`}
          >
            <FiPlus size={18} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
