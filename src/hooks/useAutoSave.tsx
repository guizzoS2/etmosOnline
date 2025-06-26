import { useCallback, useEffect, useRef, useState } from 'react';
import { characterService } from '../services/firestore';
import type { Character } from '../types';

interface UseAutoSaveProps {
  characterId: string | null;
  character: Character | null;
  isOwner: boolean;
  debounceMs?: number;
  throttleMs?: number;
}

interface UseAutoSaveReturn {
  isSaving: boolean;
  isSuccess: boolean;
  error: string | null;
  forceSave: () => Promise<void>;
}

export function useAutoSave({
  characterId,
  character,
  isOwner,
  debounceMs = 1500,
  throttleMs = 5000,
}: UseAutoSaveProps): UseAutoSaveReturn {
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const throttleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSaveRef = useRef<number>(0);
  const lastCharacterRef = useRef<Character | null>(null);
  const pendingSaveRef = useRef<boolean>(false);
  const successTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Compare character objects to get only changed fields
  const getChangedFields = useCallback((oldChar: Character | null, newChar: Character | null) => {
    if (!oldChar || !newChar) return null;

    const changes: Partial<Character> = {};
    let hasChanges = false;

    // Helper function to deep compare objects
    const deepEqual = (a: unknown, b: unknown): boolean => {
      if (a === b) return true;
      if (a == null || b == null) return false;
      if (typeof a !== typeof b) return false;
      
      if (typeof a === 'object') {
        const keysA = Object.keys(a as Record<string, unknown>);
        const keysB = Object.keys(b as Record<string, unknown>);
        if (keysA.length !== keysB.length) return false;
        
        for (const key of keysA) {
          if (!keysB.includes(key) || !deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])) {
            return false;
          }
        }
        return true;
      }
      
      return false;
    };

    // Check each top-level field
    const fieldsToCheck: (keyof Character)[] = [
      'nome', 'anoEscolar', 'nivel', 'idade', 'dadosEmpenho',
      'atributos', 'ferimentos', 'fadiga', 'conceito', 'habilidades',
      'selectedCards', 'marcosCrescimento'
    ];

    for (const field of fieldsToCheck) {
      if (!deepEqual(oldChar[field], newChar[field])) {
        (changes as Record<string, unknown>)[field] = newChar[field];
        hasChanges = true;
      }
    }

    return hasChanges ? changes : null;
  }, []);

  // Perform the actual save operation
  const performSave = useCallback(async (characterToSave: Character, fieldsToUpdate?: Partial<Character>) => {
    if (!characterId || !isOwner) return;

    try {
      setIsSaving(true);
      setError(null);

      // Use field-level updates if provided, otherwise save everything
      const updateData = fieldsToUpdate || characterToSave;
      
      await characterService.update(characterId, updateData);
      
      lastSaveRef.current = Date.now();
      lastCharacterRef.current = { ...characterToSave };
      pendingSaveRef.current = false;
      
      setIsSaving(false);
      setIsSuccess(true);

      // Clear success indicator after 2 seconds
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
      successTimeoutRef.current = setTimeout(() => {
        setIsSuccess(false);
      }, 2000);

    } catch (err) {
      console.error('Auto-save error:', err);
      setError('Erro ao salvar');
      setIsSaving(false);
      pendingSaveRef.current = false;
    }
  }, [characterId, isOwner]);

  // Force save function for manual triggers
  const forceSave = useCallback(async () => {
    if (!character || !characterId || !isOwner) return;

    // Clear any pending debounced saves
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    const changedFields = getChangedFields(lastCharacterRef.current, character);
    if (changedFields) {
      await performSave(character, changedFields);
    }
  }, [character, characterId, isOwner, getChangedFields, performSave]);

  // Debounced save function
  const debouncedSave = useCallback(() => {
    if (!character || !characterId || !isOwner) return;

    // Clear existing debounce timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Clear success state when user starts typing again
    if (isSuccess) {
      setIsSuccess(false);
    }

    // Set new debounce timeout
    debounceTimeoutRef.current = setTimeout(async () => {
      const changedFields = getChangedFields(lastCharacterRef.current, character);
      if (changedFields) {
        pendingSaveRef.current = true;
        await performSave(character, changedFields);
      }
    }, debounceMs);

    // Throttle: Force save if too much time has passed
    const now = Date.now();
    if (now - lastSaveRef.current > throttleMs && !pendingSaveRef.current) {
      // Clear debounce and save immediately
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      
      const changedFields = getChangedFields(lastCharacterRef.current, character);
      if (changedFields) {
        pendingSaveRef.current = true;
        performSave(character, changedFields);
      }
    }
  }, [character, characterId, isOwner, debounceMs, throttleMs, getChangedFields, performSave, isSuccess]);

  // Initialize lastCharacterRef when character first loads
  useEffect(() => {
    if (character && !lastCharacterRef.current) {
      lastCharacterRef.current = { ...character };
    }
  }, [character]);

  // Trigger save when character changes
  useEffect(() => {
    if (character && isOwner) {
      debouncedSave();
    }
  }, [character, debouncedSave, isOwner]);

  // Save on page unload
  useEffect(() => {
    const handleBeforeUnload = async () => {
      if (character && characterId && isOwner) {
        const changedFields = getChangedFields(lastCharacterRef.current, character);
        if (changedFields) {
          try {
            await characterService.update(characterId, changedFields);
          } catch (error) {
            console.error('Failed to save on unload:', error);
          }
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [character, characterId, isOwner, getChangedFields]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      const debounceTimeout = debounceTimeoutRef.current;
      const throttleTimeout = throttleTimeoutRef.current;
      const successTimeout = successTimeoutRef.current;
      
      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }
      if (throttleTimeout) {
        clearTimeout(throttleTimeout);
      }
      if (successTimeout) {
        clearTimeout(successTimeout);
      }
    };
  }, []);

  return {
    isSaving,
    isSuccess,
    error,
    forceSave,
  };
} 