import { useState } from 'react';
import UndoToast from '../UndoToast';
import { sheetCardNestedClass, sheetLabelClass, sheetTitleClass } from './sheetClasses';

type Track = 'fisico' | 'mental' | 'emocional';

type GrowthMarksProps = {
  marcos: Record<Track, boolean[]>;
  isOwner: boolean;
  onChange: (track: Track, value: number) => void;
};

const TRACKS: { key: Track; label: string }[] = [
  { key: 'fisico', label: 'Físico' },
  { key: 'mental', label: 'Mental' },
  { key: 'emocional', label: 'Emocional' },
];

const TOTAL = 5;

/**
 * Three tracks of five marks. Tapping a mark fills up to it; tapping the last
 * filled one takes it back. Every change says what happened and can be undone.
 */
export default function GrowthMarks({ marcos, isOwner, onChange }: GrowthMarksProps) {
  const [lastChange, setLastChange] = useState<{
    id: number;
    track: Track;
    label: string;
    from: number;
    to: number;
  } | null>(null);

  const change = (track: Track, label: string, from: number, to: number) => {
    onChange(track, to);
    setLastChange({ id: Date.now(), track, label, from, to });
  };

  return (
    <div>
      <h2 className={sheetTitleClass}>Marcas de crescimento</h2>
      <p className="inter mt-1 mb-4 text-sm text-gray-400">Progresso em trilhas de marco</p>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {TRACKS.map((track) => {
          const value = marcos[track.key].filter(Boolean).length;
          return (
            <div key={track.key} className={sheetCardNestedClass}>
              <div className="flex items-baseline justify-between gap-2">
                <span className={sheetLabelClass}>{track.label}</span>
                <span className="inter text-sm tabular-nums text-gray-300">
                  {value} de {TOTAL}
                </span>
              </div>
              {/* 44px targets around 28px marks; the row overhangs the padding to fit five. */}
              <div className="-mx-2 mt-1 flex" role="group" aria-label={`Marcas ${track.label}, ${value} de ${TOTAL}`}>
                {Array.from({ length: TOTAL }).map((_, i) => {
                  const filled = i < value;
                  const isLast = i + 1 === value;
                  const next = isLast ? i : i + 1;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!isOwner}
                      onClick={() => change(track.key, track.label, value, next)}
                      aria-label={
                        isLast
                          ? `${track.label}: desmarcar a marca ${i + 1}`
                          : filled
                            ? `${track.label}: voltar para ${i + 1} de ${TOTAL}`
                            : `${track.label}: marcar até ${i + 1} de ${TOTAL}`
                      }
                      className={`group inline-flex h-11 w-11 items-center justify-center rounded-lg ${
                        isOwner ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`h-7 w-7 rounded border-2 border-gold transition-colors ${
                          filled ? 'bg-gold' : 'bg-transparent'
                        } ${isOwner ? '[@media(hover:hover)]:group-hover:bg-gold/50' : ''}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {lastChange ? (
        <UndoToast
          key={lastChange.id}
          message={`${lastChange.label}: ${lastChange.from} → ${lastChange.to} marcas`}
          onUndo={() => {
            onChange(lastChange.track, lastChange.from);
            setLastChange(null);
          }}
          onDismiss={() => setLastChange(null)}
        />
      ) : null}
    </div>
  );
}
