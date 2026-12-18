import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { FiX } from 'react-icons/fi';
import D6Icon from '../icons/D6Icon';
import { trapTab } from '../../lib/focusTrap';
import RollComposer from './RollComposer';

type RollPopoverProps = Omit<ComponentProps<typeof RollComposer>, 'showResult'>;

/**
 * Desktop header button that opens the roll composer under it, so rolling
 * stays one click away whatever the side column shows. Esc, the X or a click
 * outside close it; focus goes back to the button.
 */
export default function RollPopover(props: RollPopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const close = () => {
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      trapTab(e, panelRef.current);
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative hidden lg:block">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inter inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-deep-purple transition-colors hover:bg-lilac focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac"
      >
        <D6Icon size={16} />
        Rolar
      </button>
      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Rolar dados"
          tabIndex={-1}
          className="absolute right-0 top-full z-[60] mt-2 w-[24rem] rounded-xl border border-lilac/25 bg-[#110E1B] shadow-[0_16px_40px_rgba(0,0,0,0.55)] focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-lilac/20 py-1 pl-4 pr-1">
            <h2 className="playfair-display text-base font-bold text-soft-white">Rolar dados</h2>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label="Fechar"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-300 transition-colors hover:text-soft-white"
            >
              <FiX size={18} />
            </button>
          </div>
          <RollComposer {...props} showResult />
        </div>
      ) : null}
    </div>
  );
}
