import { useEffect, useState } from 'react';
import { FiAlertTriangle, FiChevronDown, FiChevronUp, FiX } from 'react-icons/fi';
import FloatingStack from '../FloatingStack';
import D6Icon from '../icons/D6Icon';
import type { DiceResult, RollDelivery } from './utils';

type DiceResultsDisplayProps = {
  results: DiceResult[];
  onClear: () => void;
};

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

const deliveryCopy: Record<RollDelivery, string> = {
  public: 'Enviada ao chat da campanha',
  gm: 'Só o Mestre vê no chat',
  local: 'Só nesta ficha (sem campanha)',
  failed: 'Não chegou ao chat da campanha',
};

/** How long a new roll stays open before it folds into a chip. */
const OPEN_FOR = 5000;

/**
 * The latest roll, with where it went. It opens on each roll, then folds into
 * a small chip so it stops covering the sheet; the chip opens it again.
 * Earlier rolls of this visit are one tap away.
 */
export default function DiceResultsDisplay({ results, onClear }: DiceResultsDisplayProps) {
  const [dismissedId, setDismissedId] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [open, setOpen] = useState(true);
  /** Hovered or focused: hold it open while it is being read. */
  const [held, setHeld] = useState(false);
  const latest = results[0];

  // Each new roll opens, history closed; a dismissed roll stays hidden only until the next one.
  useEffect(() => {
    setShowHistory(false);
    setOpen(true);
    setHeld(false);
  }, [latest?.id]);

  useEffect(() => {
    if (!open || held || showHistory || !latest) return;
    const timer = window.setTimeout(() => setOpen(false), OPEN_FOR);
    return () => window.clearTimeout(timer);
  }, [open, held, showHistory, latest]);

  const visible = latest && latest.id !== dismissedId;

  return (
    <FloatingStack>
      {/* Read once per roll; folding into the chip is not announced again. */}
      <p aria-live="polite" className="sr-only">
        {visible ? `${latest.total} em ${latest.attribute}. ${deliveryCopy[latest.delivery]}.` : ''}
      </p>
      {visible && !open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-label={`Última rolagem: ${latest.total} em ${latest.attribute}. Mostrar detalhes`}
          className={`pointer-events-auto inter inline-flex min-h-11 items-center gap-2 self-end rounded-full sm:self-center border bg-[#110E1B] pl-3 pr-4 text-sm shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-colors hover:border-gold ${
            latest.delivery === 'failed' ? 'border-red-400/60' : 'border-gold/40'
          }`}
        >
          {latest.delivery === 'failed' ? (
            <FiAlertTriangle size={16} className="text-red-300" aria-hidden />
          ) : (
            <D6Icon size={16} className="text-gold" />
          )}
          <span className="font-bold tabular-nums text-gold">{latest.total}</span>
          <span className="max-w-[10rem] truncate text-soft-white">{latest.attribute}</span>
        </button>
      ) : null}
      {visible && open ? (
        <section
          aria-label="Resultado da rolagem"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
          }}
          className="pointer-events-auto w-full rounded-xl border border-gold/30 bg-[#110E1B] shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
        >
          <div className="flex items-start gap-3 p-3">
            <p className="playfair-display min-w-[3ch] text-center text-4xl font-bold leading-none text-gold tabular-nums">
              {latest.total}
            </p>
            <div className="inter min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-soft-white">{latest.attribute}</p>
              <p className="text-sm text-gray-300 tabular-nums">
                {latest.dice1} + {latest.dice2}{' '}
                {latest.attributeValue >= 0
                  ? `+ ${latest.attributeValue}`
                  : `− ${Math.abs(latest.attributeValue)}`}
              </p>
              <p
                className={`mt-0.5 inline-flex items-center gap-1 text-xs ${
                  latest.delivery === 'failed' ? 'text-red-300' : 'text-lilac'
                }`}
              >
                {latest.delivery === 'failed' ? <FiAlertTriangle size={12} aria-hidden /> : null}
                {deliveryCopy[latest.delivery]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedId(latest.id)}
              aria-label="Fechar resultado"
              className="-m-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-[#1A1625] hover:text-soft-white"
            >
              <FiX size={18} />
            </button>
          </div>

          {results.length > 1 ? (
            <div className="border-t border-lilac/15">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                aria-expanded={showHistory}
                className="inter flex min-h-11 w-full items-center justify-between px-3 text-xs font-semibold text-lilac hover:text-soft-white"
              >
                Rolagens anteriores ({results.length - 1})
                {showHistory ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
              </button>
              {showHistory ? (
                <div className="px-3 pb-3">
                  <ul className="inter space-y-1 text-sm">
                    {results.slice(1).map((r) => (
                      <li key={r.id} className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 truncate text-gray-300">{r.attribute}</span>
                        <span className="shrink-0 tabular-nums text-gray-300">
                          <span className="font-semibold text-gold">{r.total}</span>
                          <span className="ml-2 text-xs">{timeFormat.format(r.timestamp)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={onClear}
                    className="inter mt-2 min-h-11 text-xs font-semibold text-gray-300 underline underline-offset-2 hover:text-soft-white"
                  >
                    Limpar histórico
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
    </FloatingStack>
  );
}
