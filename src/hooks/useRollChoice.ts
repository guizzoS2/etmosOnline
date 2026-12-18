import type { AttributeKey } from '../components/campaign/rolls';
import { useSyncedStorage } from './useSyncedStorage';

/** What the user last rolled for in a campaign: who, and which attribute. */
export type RollChoice = { sourceId: string | null; attribute: AttributeKey };

const DEFAULT_CHOICE: RollChoice = { sourceId: null, attribute: 'corpo' };

const parse = (raw: string): RollChoice | null => {
  try {
    const value = JSON.parse(raw) as Partial<RollChoice>;
    const attribute = value.attribute;
    if (attribute !== 'alma' && attribute !== 'corpo' && attribute !== 'mente') return null;
    return { sourceId: typeof value.sourceId === 'string' ? value.sourceId : null, attribute };
  } catch {
    return null;
  }
};
const serialize = (value: RollChoice) => JSON.stringify(value);

/**
 * The roll composer's source and attribute, remembered per campaign on this
 * device and shared by every composer on the page, so rolling Mente three
 * times takes three taps, not three re-picks.
 */
export function useRollChoice(
  campaignId: string | null | undefined,
  userId: string | null | undefined
): [RollChoice, (next: RollChoice) => void] {
  const key = campaignId && userId ? `etmos.rollChoice.${campaignId}.${userId}` : null;
  return useSyncedStorage<RollChoice>(key, DEFAULT_CHOICE, parse, serialize);
}
