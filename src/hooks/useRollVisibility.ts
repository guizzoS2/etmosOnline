import { useCallback, useEffect, useState } from 'react';
import type { RollVisibility } from '../components/campaign/rolls';

/**
 * Who sees this user's rolls in one campaign: one choice shared by the chat's
 * roll composer and the character sheet, remembered on this device.
 */
const keyFor = (campaignId: string, userId: string) =>
  `etmos.rollVisibility.${campaignId}.${userId}`;

/** Same-tab sync: `storage` only fires in other tabs. */
const CHANGE_EVENT = 'etmos:roll-visibility';

// The GM rolls in secret by default; players roll in the open.
const fallback = (isGM: boolean): RollVisibility => (isGM ? 'private' : 'public');

function read(key: string | null, isGM: boolean): RollVisibility {
  if (!key) return fallback(isGM);
  try {
    const saved = window.localStorage.getItem(key);
    if (saved === 'public' || saved === 'private') return saved;
  } catch {
    // Storage can be blocked; use the default.
  }
  return fallback(isGM);
}

export function useRollVisibility(
  campaignId: string | null | undefined,
  userId: string | null | undefined,
  isGM: boolean
): [RollVisibility, (next: RollVisibility) => void] {
  const key = campaignId && userId ? keyFor(campaignId, userId) : null;
  const [visibility, setState] = useState<RollVisibility>(() => read(key, isGM));

  // Re-read when the campaign or role changes, and follow changes made elsewhere.
  useEffect(() => {
    setState(read(key, isGM));
    if (!key) return;
    const sync = (e: Event) => {
      const changed = e instanceof StorageEvent ? e.key : (e as CustomEvent<string>).detail;
      if (changed === key) setState(read(key, isGM));
    };
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, [key, isGM]);

  const setVisibility = useCallback(
    (next: RollVisibility) => {
      setState(next);
      if (!key) return;
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Not remembered this time; the choice still holds for this screen.
      }
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
    },
    [key]
  );

  return [visibility, setVisibility];
}
