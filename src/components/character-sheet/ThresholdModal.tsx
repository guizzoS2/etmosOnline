import { FiMinus, FiPlus } from 'react-icons/fi';
import {
  calculateMaxEstresse,
  calculateMaxFerimentos,
} from './utils';
import {
  sheetIconBtnGoldClass,
  sheetPrimaryBtnClass,
  sheetSecondaryBtnClass,
  sheetTitleClass,
} from './sheetClasses';

type ThresholdModalProps = {
  type: 'ferimentos' | 'estresse';
  corpo: number;
  alma: number;
  currentModifier: number;
  thresholdModifier: number;
  onModifierChange: (value: number) => void;
  onApply: () => void;
  onClose: () => void;
};

export default function ThresholdModal({
  type,
  corpo,
  alma,
  currentModifier,
  thresholdModifier,
  onModifierChange,
  onApply,
  onClose,
}: ThresholdModalProps) {
  const baseMax =
    type === 'ferimentos'
      ? calculateMaxFerimentos(corpo, 0)
      : calculateMaxEstresse(alma, 0);
  const newMax =
    type === 'ferimentos'
      ? calculateMaxFerimentos(corpo, thresholdModifier)
      : calculateMaxEstresse(alma, thresholdModifier);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/80 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="threshold-title"
        className="w-full max-w-md rounded-2xl border border-gold/20 bg-[#110E1B] p-6 shadow-2xl"
      >
        <h3 id="threshold-title" className={sheetTitleClass}>
          Modificar {type === 'ferimentos' ? 'Ferimentos' : 'Estresse'}
        </h3>

        <div className="mt-4 space-y-3">
          <p className="inter text-sm text-gray-300">Valor base: {baseMax}</p>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onModifierChange(thresholdModifier - 1)}
              className={sheetIconBtnGoldClass}
              aria-label="Diminuir modificador"
            >
              <FiMinus size={16} />
            </button>
            <span className="playfair-display w-14 text-center text-3xl font-bold text-gold tabular-nums">
              {thresholdModifier > 0 ? `+${thresholdModifier}` : thresholdModifier}
            </span>
            <button
              type="button"
              onClick={() => onModifierChange(thresholdModifier + 1)}
              className={sheetIconBtnGoldClass}
              aria-label="Aumentar modificador"
            >
              <FiPlus size={16} />
            </button>
          </div>

          <p className="inter text-sm text-gray-400">Novo máximo: {newMax}</p>
          <p className="inter text-sm text-gray-400">
            Modificador atual: {currentModifier}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className={sheetSecondaryBtnClass}>
            Cancelar
          </button>
          <button type="button" onClick={onApply} className={sheetPrimaryBtnClass}>
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}
