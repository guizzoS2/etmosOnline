import { sheetCardNestedClass, sheetLabelClass, sheetTitleClass } from './sheetClasses';

type GrowthMarksProps = {
  marcos: {
    fisico: boolean[];
    mental: boolean[];
    emocional: boolean[];
  };
  isOwner: boolean;
  onChange: (track: 'fisico' | 'mental' | 'emocional', value: number) => void;
};

const TRACKS: { key: 'fisico' | 'mental' | 'emocional'; label: string }[] = [
  { key: 'fisico', label: 'Físico' },
  { key: 'mental', label: 'Mental' },
  { key: 'emocional', label: 'Emocional' },
];

export default function GrowthMarks({ marcos, isOwner, onChange }: GrowthMarksProps) {
  return (
    <div>
      <h2 className={sheetTitleClass}>Marcas de crescimento</h2>
      <p className="inter mt-1 mb-4 text-sm text-gray-400">Progresso em trilhas de marco</p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {TRACKS.map((track) => {
          const value = marcos[track.key].filter(Boolean).length;
          return (
            <div key={track.key} className={sheetCardNestedClass}>
              <span className={sheetLabelClass}>{track.label}</span>
              <div className="mt-3 flex gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={!isOwner}
                    onClick={() =>
                      isOwner ? onChange(track.key, i + 1 === value ? i : i + 1) : undefined
                    }
                    className={`h-7 w-7 rounded border-2 border-gold transition-colors ${
                      i < value ? 'bg-gold' : 'bg-transparent'
                    } ${isOwner ? 'hover:bg-gold/50 cursor-pointer' : 'cursor-default'}`}
                    aria-label={`${track.label} marco ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
