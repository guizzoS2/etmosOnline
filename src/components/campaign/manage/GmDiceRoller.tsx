import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import D6Icon from '../../icons/D6Icon';
import { chatService } from '../../../services/firestore';
import {
  campaignInputClass,
  campaignLabelClass,
  campaignNestedClass,
  campaignPanelClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTitleClass,
} from '../campaignClasses';

type RollResult = { dice1: number; dice2: number; bonus: number; total: number; timestamp: string };

type GmDiceRollerProps = {
  campaignId: string;
  userId: string;
  userName: string;
};

/** The GM's 2d6 + bonus roller. Public rolls are posted to the campaign chat. */
export default function GmDiceRoller({ campaignId, userId, userName }: GmDiceRollerProps) {
  const [diceBonus, setDiceBonus] = useState(0);
  const [isRollPublic, setIsRollPublic] = useState(false);
  const [lastRoll, setLastRoll] = useState<RollResult | null>(null);

  const rollDice = async () => {
    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + diceBonus;

    setLastRoll({
      dice1,
      dice2,
      bonus: diceBonus,
      total,
      timestamp: new Date().toLocaleTimeString(),
    });

    if (isRollPublic) {
      await chatService.sendMessage(campaignId, {
        userId,
        userName,
        message: `Rolou ${total} (${dice1} + ${dice2} + ${diceBonus})`,
        type: 'dice',
        isPrivate: false,
        diceResult: { dice1, dice2, bonus: diceBonus, total, attribute: 'Rolagem do Mestre' },
      });
    }
  };

  return (
    <section className={`${campaignPanelClass} lg:col-span-2`}>
      <h2 className={`${campaignTitleClass} mb-4`}>Rolagem de Dados</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className={campaignNestedClass}>
          <label htmlFor="dice-bonus" className={campaignLabelClass}>
            Bônus
          </label>
          <input
            id="dice-bonus"
            type="number"
            value={diceBonus}
            onChange={(e) => setDiceBonus(parseInt(e.target.value, 10) || 0)}
            className={campaignInputClass}
          />
        </div>
        <div className={campaignNestedClass}>
          <span className={campaignLabelClass}>Visibilidade</span>
          <button
            type="button"
            onClick={() => setIsRollPublic(!isRollPublic)}
            className={`${campaignSecondaryBtnClass} w-full`}
          >
            {isRollPublic ? <FiEye /> : <FiEyeOff />}
            <span>{isRollPublic ? 'Pública' : 'Privada'}</span>
          </button>
        </div>
        <div className={`${campaignNestedClass} flex items-end`}>
          <button
            type="button"
            onClick={rollDice}
            className={`${campaignPrimaryBtnClass} w-full py-3`}
          >
            <D6Icon size={18} /> Rolar 2d6 + Bônus
          </button>
        </div>
      </div>
      {lastRoll && (
        <div className={`${campaignNestedClass} mt-4 text-center`}>
          <p className="inter text-sm text-gray-400">Última rolagem ({lastRoll.timestamp})</p>
          <p className="playfair-display text-2xl font-bold text-gold">
            {lastRoll.total}
            <span className="inter text-base font-normal text-gray-300">
              {' '}
              ({lastRoll.dice1} + {lastRoll.dice2} + {lastRoll.bonus})
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
