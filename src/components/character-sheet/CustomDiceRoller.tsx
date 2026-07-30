import { useState } from 'react';
import { FiDribbble } from 'react-icons/fi';
import { sheetIconBtnGoldClass, sheetNumberInputClass } from './sheetClasses';

type CustomDiceRollerProps = {
  onRoll: (
    dice1: number,
    dice2: number,
    modifier: number,
    total: number,
    isPublic: boolean
  ) => void;
  isPublic: boolean;
};

export default function CustomDiceRoller({ onRoll, isPublic }: CustomDiceRollerProps) {
  const [modifier, setModifier] = useState(0);

  const handleRoll = () => {
    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + modifier;
    onRoll(dice1, dice2, modifier, total, isPublic);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inter font-semibold text-soft-white">2d6 +</span>
      <input
        type="number"
        value={modifier}
        onChange={(e) => setModifier(parseInt(e.target.value, 10) || 0)}
        className={`${sheetNumberInputClass} w-16`}
        placeholder="0"
        aria-label="Modificador"
      />
      <button
        type="button"
        onClick={handleRoll}
        className={sheetIconBtnGoldClass}
        title="Rolar 2d6 + modificador"
        aria-label="Rolar dados"
      >
        <FiDribbble size={16} />
      </button>
    </div>
  );
}
