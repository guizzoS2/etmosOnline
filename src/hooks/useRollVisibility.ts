import type { RollVisibility } from '../components/campaign/rolls';
import { useSyncedStorage } from './useSyncedStorage';

const parse = (raw: string): RollVisibility | null =>
  raw === 'public' || raw === 'private' ? raw : null;
const serialize = (value: RollVisibility) => value;

/**
 * Who sees this user's rolls in one campaign: one choice shared by the chat's
 * roll composer and the character sheet, remembered on this device.
 * The GM rolls in secret by default; players roll in the open.
 */
export function useRollVisibility(
  campaignId: string | null | undefined,
  userId: string | null | undefined,
  isGM: boolean
): [RollVisibility, (next: RollVisibility) => void] {
  const key = campaignId && userId ? `etmos.rollVisibility.${campaignId}.${userId}` : null;
  return useSyncedStorage<RollVisibility>(key, isGM ? 'private' : 'public', parse, serialize);
}
