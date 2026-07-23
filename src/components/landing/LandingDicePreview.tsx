import { useEffect, useRef, useState } from 'react';

const ATTRIBUTES = [
  { name: 'Alma', value: 2, icon: '🜁' },
  { name: 'Corpo', value: 4, icon: '🜂' },
  { name: 'Mente', value: 0, icon: '🜃' },
] as const;

type RollEntry = {
  formula: string;
  result: number;
  attr: string;
};

function getTimeLabel() {
  return 'Agora';
}

/** Preview compacto do rola-dados — altura fixa + scrollbar temática. */
export default function LandingDicePreview() {
  const [history, setHistory] = useState<RollEntry[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const handleRoll = (attr: (typeof ATTRIBUTES)[number]) => {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const result = d1 + d2 + attr.value;
    setHistory((prev) => [
      ...prev,
      {
        formula: `2d6+${attr.value} (${d1}, ${d2})`,
        result,
        attr: attr.name,
      },
    ]);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [history]);

  return (
    <div className="flex h-[420px] flex-col overflow-hidden rounded-xl border-2 border-gold/30 bg-[#1A1625]">
      <div className="shrink-0 border-b border-lilac/30 bg-deep-purple px-4 py-3">
        <h3 className="playfair-display text-lg font-bold text-gold">Rola-dados</h3>
        <p className="inter text-xs text-gray-400">Demo interativa — clique num atributo</p>
      </div>

      <div className="grid min-h-0 flex-1 gap-3 p-4 sm:grid-cols-[1fr_auto]">
        <div
          ref={listRef}
          className="landing-scroll flex h-full max-h-full flex-col gap-2 overflow-y-auto overflow-x-hidden rounded-lg border border-lilac/20 bg-[#0D0B14] p-3"
        >
          {history.length === 0 ? (
            <p className="inter my-auto text-center text-sm text-gray-400">Nenhuma rolagem ainda.</p>
          ) : (
            history.map((h, i) => (
              <div
                key={`${h.attr}-${i}`}
                className="flex shrink-0 items-center justify-between gap-3 rounded-lg border border-gold/20 bg-[#110E1B] px-3 py-2"
              >
                <div>
                  <p className="inter text-xs font-semibold text-lilac">{h.attr}</p>
                  <p className="inter text-xs text-gray-400">{h.formula}</p>
                  <p className="inter text-[10px] text-gray-500">{getTimeLabel()}</p>
                </div>
                <span className="playfair-display text-2xl font-bold text-gold">{h.result}</span>
              </div>
            ))
          )}
          <div ref={endRef} className="h-0 w-full shrink-0" aria-hidden />
        </div>

        <div className="flex shrink-0 flex-row gap-2 sm:w-40 sm:flex-col">
          {ATTRIBUTES.map((attr) => (
            <button
              key={attr.name}
              type="button"
              onClick={() => handleRoll(attr)}
              className="inter flex flex-1 items-center justify-between gap-2 rounded-lg border-2 border-gold/40 bg-deep-purple px-3 py-2.5 text-sm font-bold text-soft-white transition-colors hover:border-gold hover:bg-[#110E1B] hover:text-gold sm:flex-none"
            >
              <span className="flex items-center gap-2">
                <span aria-hidden>{attr.icon}</span>
                {attr.name}
              </span>
              <span className="rounded bg-gold px-2 py-0.5 text-xs font-extrabold text-[#0D0B14]">
                {attr.value}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
