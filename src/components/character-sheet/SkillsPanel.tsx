import type { Character } from '../../types';
import SheetTextArea from './SheetTextArea';
import { sheetTitleClass } from './sheetClasses';

type SkillsPanelProps = {
  habilidades: Character['habilidades'];
  isOwner: boolean;
  onChange: (field: keyof Character['habilidades'], value: string) => void;
  onBlur: () => void;
};

export default function SkillsPanel({
  habilidades,
  isOwner,
  onChange,
  onBlur,
}: SkillsPanelProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className={sheetTitleClass}>Perícias & habilidades</h2>
        <p className="inter mt-1 mb-4 text-sm text-gray-400">
          Origens, práticas e teóricas
        </p>
      </div>
      <SheetTextArea
        label="Origens"
        value={habilidades.origens}
        onUpdate={(v) => onChange('origens', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
      <SheetTextArea
        label="Práticas"
        value={habilidades.praticas}
        onUpdate={(v) => onChange('praticas', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
      <SheetTextArea
        label="Teóricas"
        value={habilidades.teoricas}
        onUpdate={(v) => onChange('teoricas', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
    </div>
  );
}
