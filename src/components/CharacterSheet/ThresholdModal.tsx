import { FiMinus, FiPlus } from 'react-icons/fi';

interface ThresholdModalProps {
  isOpen: boolean;
  type: 'ferimentos' | 'estresse';
  currentModifier: number;
  thresholdModifier: number;
  setThresholdModifier: (modifier: number) => void;
  onClose: () => void;
  onApply: () => void;
  calculateMaxFerimentos: (corpoValue: number, modifier: number) => number;
  calculateMaxEstresse: (almaValue: number, modifier: number) => number;
  characterData: {
    atributos: {
      alma: number;
      corpo: number;
    };
    ferimentos: {
      modifier: number;
    };
    fadiga: {
      modifier: number;
    };
  };
}

export default function ThresholdModal({
  isOpen,
  type,
  currentModifier,
  thresholdModifier,
  setThresholdModifier,
  onClose,
  onApply,
  calculateMaxFerimentos,
  calculateMaxEstresse,
  characterData
}: ThresholdModalProps) {
  if (!isOpen) return null;

  const baseValue = type === 'ferimentos' 
    ? calculateMaxFerimentos(characterData.atributos.corpo, 0)
    : calculateMaxEstresse(characterData.atributos.alma, 0);

  const newMaxValue = type === 'ferimentos' 
    ? calculateMaxFerimentos(characterData.atributos.corpo, thresholdModifier || 0)
    : calculateMaxEstresse(characterData.atributos.alma, thresholdModifier || 0);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-etmos-purple rounded-xl p-6 border border-etmos-gold/40 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold text-etmos-gold mb-4 font-cinzel">
          Modificar {type === 'ferimentos' ? 'Ferimentos' : 'Estresse'}
        </h3>
        <div className="mb-4">
          <p className="text-gray-300 mb-2">
            Valor base: {baseValue}
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setThresholdModifier(thresholdModifier - 1)}
              className="w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark flex items-center justify-center hover:bg-opacity-90 transition"
            >
              <FiMinus size={16} />
            </button>
            <span className="text-2xl font-bold text-etmos-gold w-12 text-center">
              {thresholdModifier > 0 ? `+${thresholdModifier}` : thresholdModifier}
            </span>
            <button
              onClick={() => setThresholdModifier(thresholdModifier + 1)}
              className="w-8 h-8 rounded-full bg-etmos-gold text-etmos-dark flex items-center justify-center hover:bg-opacity-90 transition"
            >
              <FiPlus size={16} />
            </button>
          </div>
          <p className="text-gray-400 text-sm mt-2">
            Novo máximo: {newMaxValue}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Modificador atual: {currentModifier}
          </p>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-600 text-white hover:bg-gray-700 transition"
          >
            Cancelar
          </button>
          <button
            onClick={onApply}
            className="px-4 py-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
} 