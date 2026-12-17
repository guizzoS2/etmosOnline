import { useEffect, useState } from 'react';
import { FiAlertTriangle, FiChevronDown, FiChevronUp, FiX } from 'react-icons/fi';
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

/**
 * The latest roll, small and dismissible, with where it went. Earlier rolls
 * of this visit are one tap away.
 */
export default function DiceResultsDisplay({ results, onClear }: DiceResultsDisplayProps) {
  const [dismissedId, setDismissedId] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const latest = results[0];

  // Each new roll shows collapsed; a dismissed roll stays hidden only until the next one.
  useEffect(() => setShowHistory(false), [latest?.id]);

  const visible = latest && latest.id !== dismissedId;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-30 flex justify-end sm:inset-x-auto sm:right-4 sm:bottom-4"
    >
      {visible ? (
        <section
          aria-label="Resultado da rolagem"
          className="pointer-events-auto w-full max-w-sm rounded-xl border border-gold/30 bg-[#110E1B] shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
        >
          <div className="flex items-start gap-3 p-3">
            <p className="playfair-display min-w-[3ch] text-center text-4xl font-bold leading-none text-gold tabular-nums">
              {latest.total}
            </p>
            <div className="inter min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-soft-white">{latest.attribute}</p>
              <p className="text-sm text-gray-300 tabular-nums">
                {latest.dice1} + {latest.dice2} + {latest.attributeValue}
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
    </div>
  );
}
