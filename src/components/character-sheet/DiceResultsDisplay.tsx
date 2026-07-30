import type { Campaign } from '../../types';
import type { DiceResult } from './utils';
import { getTimeAgo } from './utils';
import { sheetCardNestedClass, sheetSecondaryBtnClass, sheetTitleClass } from './sheetClasses';

type DiceResultsDisplayProps = {
  results: DiceResult[];
  onClear: () => void;
  campaignInfo?: Campaign | null;
};

export default function DiceResultsDisplay({
  results,
  onClear,
  campaignInfo,
}: DiceResultsDisplayProps) {
  if (results.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-30 w-80 max-w-[calc(100vw-2rem)] sm:w-96">
      <div className="rounded-xl border border-gold/20 bg-[#110E1B] p-3 shadow-2xl sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h4 className={sheetTitleClass}>Resultados dos dados</h4>
          {campaignInfo ? (
            <span className="inter rounded-full border border-lilac/30 bg-[#1A1625] px-2 py-0.5 text-xs text-lilac">
              Em campanha
            </span>
          ) : null}
        </div>

        <div className="landing-scroll max-h-60 space-y-2 overflow-y-auto md:max-h-80">
          {results.map((result) => (
            <div key={result.id} className={sheetCardNestedClass}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="inter text-sm font-semibold text-gold">{result.attribute}</span>
                <span className="inter text-xs text-gray-500">
                  {getTimeAgo(result.timestamp)}
                </span>
              </div>
              <p className="inter text-sm text-gray-300">
                2d6+{result.attributeValue} ({result.dice1}, {result.dice2})
              </p>
              <p className="playfair-display text-3xl font-bold text-gold tabular-nums">
                {result.total}
              </p>
            </div>
          ))}
        </div>

        <button type="button" onClick={onClear} className={`${sheetSecondaryBtnClass} mt-3 w-full`}>
          Limpar histórico
        </button>
      </div>
    </div>
  );
}
