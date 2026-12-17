import { useCallback, useRef, useState } from 'react';
import ConfirmDialog, { type ConfirmOptions } from '../components/ConfirmDialog';

/**
 * `confirm(options)` opens a ConfirmDialog and resolves to the answer.
 * Render `dialog` once in the component that calls it.
 */
export function useConfirm() {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolveRef = useRef<((answer: boolean) => void) | null>(null);

  const confirm = useCallback((next: ConfirmOptions) => {
    resolveRef.current?.(false);
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const answer = useCallback((value: boolean) => {
    resolveRef.current?.(value);
    resolveRef.current = null;
    setOptions(null);
  }, []);

  const onConfirm = useCallback(() => answer(true), [answer]);
  const onCancel = useCallback(() => answer(false), [answer]);

  const dialog = options ? (
    <ConfirmDialog {...options} onConfirm={onConfirm} onCancel={onCancel} />
  ) : null;

  return { confirm, dialog };
}
