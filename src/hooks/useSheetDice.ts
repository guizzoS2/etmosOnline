import { useState } from 'react';
import { chatService } from '../services/firestore';
import type { AuthUser, Campaign, Character, ChatMessage } from '../types';
import type { DiceResult } from '../components/character-sheet';

const rollD6 = () => Math.floor(Math.random() * 6) + 1;

type Roll = {
  attribute: string;
  dice1: number;
  dice2: number;
  bonus: number;
  total: number;
  isPublic: boolean;
  message: string;
};

/**
 * Dice rolled from a character sheet: the last five stay on screen and, when
 * the character is in a campaign, each roll goes to its chat. A private roll
 * is addressed to the GM.
 */
export function useSheetDice(
  character: Character | null,
  campaign: Campaign | null,
  user: AuthUser | null
) {
  const [results, setResults] = useState<DiceResult[]>([]);

  const record = async (roll: Roll) => {
    const id = Date.now();
    const inCampaign = Boolean(campaign?.id && character && user);
    setResults((prev) => [
      {
        id,
        delivery: !inCampaign ? 'local' : roll.isPublic ? 'public' : 'gm',
        attribute: roll.attribute,
        dice1: roll.dice1,
        dice2: roll.dice2,
        attributeValue: roll.bonus,
        total: roll.total,
        timestamp: new Date(),
      },
      ...prev.slice(0, 4),
    ]);

    if (!campaign?.id || !character || !user) return;

    const roller = user.id === campaign.gmId ? 'Mestre' : user.displayName || 'Jogador';
    const message: Omit<ChatMessage, 'id' | 'campaignId' | 'timestamp'> = {
      userId: user.id,
      userName: `${character.nome || 'Personagem'} (${roller})`,
      message: roll.message,
      type: roll.isPublic ? 'dice' : 'private-dice',
      diceResult: {
        dice1: roll.dice1,
        dice2: roll.dice2,
        bonus: roll.bonus,
        total: roll.total,
        attribute: roll.attribute,
        source: character.nome || 'Personagem',
      },
      isPrivate: !roll.isPublic,
      ...(roll.isPublic ? {} : { targetUserId: campaign.gmId }),
    };

    try {
      await chatService.sendMessage(campaign.id, message);
    } catch (err) {
      console.error('Error sending dice roll to campaign chat:', err);
      setResults((prev) => prev.map((r) => (r.id === id ? { ...r, delivery: 'failed' } : r)));
    }
  };

  /** Rolls 2d6 + the attribute value. */
  const rollAttribute = (attributeValue: number, attributeName: string, isPublic: boolean) => {
    const dice1 = rollD6();
    const dice2 = rollD6();
    return record({
      attribute: attributeName,
      dice1,
      dice2,
      bonus: attributeValue,
      total: dice1 + dice2 + attributeValue,
      isPublic,
      message: `rolou ${attributeName}`,
    });
  };

  /** Records a roll already made by the custom dice roller. */
  const recordCustomRoll = (
    dice1: number,
    dice2: number,
    modifier: number,
    total: number,
    isPublic: boolean
  ) =>
    record({
      attribute: `Rolagem Customizada (2d6+${modifier})`,
      dice1,
      dice2,
      bonus: modifier,
      total,
      isPublic,
      message: 'rolou dados customizados',
    });

  return { results, rollAttribute, recordCustomRoll, clear: () => setResults([]) };
}
