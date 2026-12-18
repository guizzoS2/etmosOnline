import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * One column for everything that floats at the bottom of the screen (roll
 * result, "Desfazer" notice), so they stack instead of covering each other.
 * A page lifts the column above its own fixed bars by setting
 * `--floating-stack-offset` on the root element.
 */
const STACK_ID = 'floating-stack';

function stackRoot(): HTMLElement {
  let root = document.getElementById(STACK_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = STACK_ID;
    root.className =
      'pointer-events-none fixed inset-x-3 z-[80] mx-auto flex flex-col items-stretch gap-2 sm:max-w-[24rem]';
    root.style.bottom =
      'calc(var(--floating-stack-offset, 0px) + env(safe-area-inset-bottom, 0px) + 0.75rem)';
    document.body.appendChild(root);
  }
  return root;
}

const noop = () => () => {};

type FloatingStackProps = {
  children: ReactNode;
  /** Lower comes first (higher on screen); the notice sits nearest the thumb. */
  order?: 'top' | 'bottom';
};

export default function FloatingStack({ children, order = 'top' }: FloatingStackProps) {
  // Created on first use, client only.
  const root = useSyncExternalStore(noop, stackRoot, () => null);
  if (!root) return null;
  return createPortal(
    <div className={`pointer-events-none flex flex-col ${order === 'top' ? 'order-1' : 'order-2'}`}>
      {children}
    </div>,
    root
  );
}
