import { useCallback, useEffect, useRef, useState } from 'react';
import { characterService } from '../services/firestore';
import type { Character } from '../types';

/**
 * - `idle`: nothing edited yet in this visit
 * - `pending`: there are edits waiting for the debounce
 * - `saving`: a write is in flight
 * - `saved`: everything on screen is stored (see `lastSavedAt`)
 * - `error`: the last write failed; `retry` tries again
 */
export type AutoSaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

interface UseAutoSaveProps {
  characterId: string | null;
  character: Character | null;
  isOwner: boolean;
  debounceMs?: number;
  /** Longest a run of edits waits before it is saved anyway. */
  maxWaitMs?: number;
}

interface UseAutoSaveReturn {
  status: AutoSaveStatus;
  lastSavedAt: Date | null;
  error: string | null;
  /** Saves pending edits now (on blur, on the save button, on retry). */
  forceSave: () => Promise<void>;
}

const SAVED_FIELDS: (keyof Character)[] = [
  'nome',
  'anoEscolar',
  'nivel',
  'idade',
  'dadosEmpenho',
  'atributos',
  'ferimentos',
  'fadiga',
  'conceito',
  'habilidades',
  'selectedCards',
  'marcosCrescimento',
];

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) =>
    deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
  );
}

/** The saved fields that differ between two versions, or null when none do. */
export function changedFields(
  saved: Character | null,
  current: Character | null
): Partial<Character> | null {
  if (!saved || !current) return null;
  const changes: Partial<Character> = {};
  let any = false;
  for (const field of SAVED_FIELDS) {
    if (!deepEqual(saved[field], current[field])) {
      (changes as Record<string, unknown>)[field] = current[field];
      any = true;
    }
  }
  return any ? changes : null;
}

/**
 * Saves the edited fields of a character a moment after the owner stops
 * editing, and reports what is on screen versus what is stored.
 */
export function useAutoSave({
  characterId,
  character,
  isOwner,
  debounceMs = 1500,
  maxWaitMs = 5000,
}: UseAutoSaveProps): UseAutoSaveReturn {
  const [status, setStatus] = useState<AutoSaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** The version of the character that is stored in Firestore. */
  const savedRef = useRef<Character | null>(null);
  /** The latest version on screen, for saves started by timers. */
  const latestRef = useRef<Character | null>(character);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtySinceRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);

  latestRef.current = character;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const save = useCallback(async (): Promise<void> => {
    clearTimer();
    if (!characterId || !isOwner || inFlightRef.current) return;
    const snapshot = latestRef.current;
    const changes = changedFields(savedRef.current, snapshot);
    if (!snapshot || !changes) return;

    inFlightRef.current = true;
    setStatus('saving');
    setError(null);
    try {
      await characterService.update(characterId, changes);
      savedRef.current = snapshot;
      dirtySinceRef.current = null;
      setLastSavedAt(new Date());
      setStatus('saved');
    } catch (err) {
      console.error('Auto-save error:', err);
      setError('Não foi possível salvar. Suas alterações continuam na tela.');
      setStatus('error');
    } finally {
      inFlightRef.current = false;
    }

    // Edits made while the write was in flight still need saving.
    if (changedFields(savedRef.current, latestRef.current)) {
      timerRef.current = setTimeout(() => void save(), debounceMs);
    }
  }, [characterId, isOwner, debounceMs]);

  // The first version that loads is what is stored.
  useEffect(() => {
    if (character && !savedRef.current) savedRef.current = character;
  }, [character]);

  // Schedule a save whenever the character drifts from the stored version.
  useEffect(() => {
    if (!isOwner || !changedFields(savedRef.current, character)) return;
    const now = Date.now();
    dirtySinceRef.current ??= now;
    setStatus((s) => (s === 'saving' || s === 'error' ? s : 'pending'));
    clearTimer();
    const waited = now - dirtySinceRef.current;
    timerRef.current = setTimeout(
      () => void save(),
      waited >= maxWaitMs ? 0 : Math.min(debounceMs, maxWaitMs - waited)
    );
  }, [character, isOwner, save, debounceMs, maxWaitMs]);

  // Warn before leaving with unsaved edits; a write cannot finish during unload.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isOwner && changedFields(savedRef.current, latestRef.current)) {
        void save();
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isOwner, save]);

  // Leaving the sheet inside the app: save what is still pending.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(
    () => () => {
      clearTimer();
      void saveRef.current();
    },
    []
  );

  return { status, lastSavedAt, error, forceSave: save };
}
