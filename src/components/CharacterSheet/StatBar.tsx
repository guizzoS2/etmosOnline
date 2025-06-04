import { FiHeart, FiZap, FiMinus, FiPlus, FiSettings } from 'react-icons/fi';

interface StatBarProps {
  type: 'estresse' | 'ferimentos';
  current: number;
  max: number;
  label: string;
  color: string;
  condition?: { text: string; color: string };
  onIncrement: () => void;
  onDecrement: () => void;
  onOpenThresholdModal: () => void;
  characterData: {
    atributos: {
      alma: number;
      corpo: number;
    };
  };
  disabled?: boolean;
}

export default function StatBar({ 
  type, 
  current, 
  max, 
  label, 
  color,
  condition,
  onIncrement,
  onDecrement,
  onOpenThresholdModal,
  characterData,
  disabled = false
}: StatBarProps) {
  // For visual display, cap at 100% for both types
  const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const isOverMax = current > max;
  
  // Check if buttons should be disabled
  const isDecrementDisabled = disabled || current <= 0;
  const isIncrementDisabled = disabled || (type === 'ferimentos' && current >= max);

  return (
    <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
        <h3 className="text-lg font-bold text-etmos-gold flex items-center gap-2 font-cinzel">
          {type === 'ferimentos' ? <FiHeart className="text-red-400" /> : <FiZap className="text-yellow-400" />}
          {label}
          <button
            onClick={onOpenThresholdModal}
            disabled={disabled}
            className={`ml-2 p-2 md:p-1 text-etmos-gold rounded-full transition-colors min-w-[2rem] min-h-[2rem] md:min-w-[1.5rem] md:min-h-[1.5rem] ${
              disabled 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:text-etmos-gold/80 hover:bg-etmos-gold/20'
            }`}
            title={`Modificar ${type === 'ferimentos' ? 'Ferimentos' : 'Estresse'}`}
          >
            <FiSettings size={16} />
          </button>
        </h3>
        {condition && (
          <span className={`text-sm font-semibold ${condition.color} text-center`}>
            {condition.text}
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-3 md:gap-4">
        {/* Decrement Button */}
        <button
          onClick={onDecrement}
          className={`w-10 h-10 md:w-8 md:h-8 rounded-full flex items-center justify-center transition font-bold touch-manipulation ${
            isDecrementDisabled 
              ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
              : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
          }`}
          disabled={isDecrementDisabled}
        >
          <FiMinus size={18} />
        </button>

        {/* Progress Bar */}
        <div className="flex-1 relative">
          <div className="w-full h-10 md:h-8 bg-etmos-dark rounded-lg border border-etmos-gold/40 overflow-hidden">
            {/* Main fill */}
            <div 
              className={`h-full ${color} transition-all duration-300 relative`}
              style={{ width: `${percentage}%` }}
            />
            {/* Current value display */}
            <div className="absolute inset-0 flex items-center justify-center h-full">
              <div className="flex items-center justify-center h-full">
                <span className={`font-bold text-base md:text-sm drop-shadow-lg ${
                  isOverMax ? 'text-red-200' : 'text-white'
                }`}>
                  {current}/{max}
                  {isOverMax && type === 'estresse' && (
                    <span className="text-red-300 ml-1">!</span>
                  )}
                </span>
              </div>
            </div>
          </div>
          {/* Formula display */}
          <div className="text-xs text-gray-500 mt-1 text-center">
            {type === 'estresse' 
              ? `Máximo = 4 + Alma (${4} + ${characterData.atributos.alma})`
              : `Máximo = 4 + Corpo÷2 (${4} + ${Math.floor(characterData.atributos.corpo / 2)})`
            }
          </div>
        </div>

        {/* Increment Button */}
        <button
          onClick={onIncrement}
          className={`w-10 h-10 md:w-8 md:h-8 rounded-full flex items-center justify-center transition font-bold touch-manipulation ${
            isIncrementDisabled 
              ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
              : 'bg-etmos-gold text-etmos-dark hover:bg-opacity-90'
          }`}
          disabled={isIncrementDisabled}
        >
          <FiPlus size={18} />
        </button>
      </div>
    </div>
  );
} 