import { useCallback, useEffect, useState } from 'react';

/** Same-tab sync: `storage` only fires in other tabs. */
const CHANGE_EVENT = 'etmos:synced-storage';

function read<T>(key: string | null, fallback: T, parse: (raw: string) => T | null): T {
  if (!key) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) return parse(raw) ?? fallback;
  } catch {
    // Storage can be blocked; use the fallback.
  }
  return fallback;
}

/**
 * A value remembered on this device under `key`, kept in step across every
 * component (and tab) that reads the same key. A null key means "don't
 * remember": the value lives only in this component.
 */
export function useSyncedStorage<T>(
  key: string | null,
  fallback: T,
  parse: (raw: string) => T | null,
  serialize: (value: T) => string
): [T, (next: T) => void] {
  const [value, setState] = useState<T>(() => read(key, fallback, parse));
  // The fallback and parser are compared by content, so callers may pass literals.
  const fallbackSig = serialize(fallback);

  useEffect(() => {
    setState(read(key, fallback, parse));
    if (!key) return;
    const sync = (e: Event) => {
      const changed = e instanceof StorageEvent ? e.key : (e as CustomEvent<string>).detail;
      if (changed === key) setState(read(key, fallback, parse));
    };
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fallback tracked by its signature
  }, [key, fallbackSig]);

  const set = useCallback(
    (next: T) => {
      setState(next);
      if (!key) return;
      try {
        window.localStorage.setItem(key, serialize(next));
      } catch {
        // Not remembered this time; the choice still holds for this screen.
      }
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
    },
    [key, serialize]
  );

  return [value, set];
}
