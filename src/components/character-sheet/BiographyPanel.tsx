import type { Character } from '../../types';
import SheetTextArea from './SheetTextArea';
import { sheetTitleClass } from './sheetClasses';

type BiographyPanelProps = {
  conceito: Character['conceito'];
  isOwner: boolean;
  onChange: (field: keyof Character['conceito'], value: string) => void;
  onBlur: () => void;
};

export default function BiographyPanel({
  conceito,
  isOwner,
  onChange,
  onBlur,
}: BiographyPanelProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className={sheetTitleClass}>Biografia & anotações</h2>
        <p className="inter mt-1 mb-4 text-sm text-gray-400">
          Conceito, aparência, valores e futuro
        </p>
      </div>
      <SheetTextArea
        label="Básicos"
        value={conceito.basicos}
        onUpdate={(v) => onChange('basicos', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
      <SheetTextArea
        label="Aparência"
        value={conceito.aparencia}
        onUpdate={(v) => onChange('aparencia', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
      <SheetTextArea
        label="Valores"
        value={conceito.valores}
        onUpdate={(v) => onChange('valores', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
      <SheetTextArea
        label="Futuro"
        value={conceito.futuro}
        onUpdate={(v) => onChange('futuro', v)}
        onBlur={onBlur}
        readOnly={!isOwner}
      />
    </div>
  );
}
