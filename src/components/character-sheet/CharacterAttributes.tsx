import StatBlock from './StatBlock';
import { sheetCardClass, sheetTitleClass } from './sheetClasses';

type CharacterAttributesProps = {
  alma: number;
  corpo: number;
  mente: number;
  isOwner: boolean;
  onChange: (attr: 'alma' | 'corpo' | 'mente', value: number) => void;
  onRoll: (value: number, name: string) => void;
};

export default function CharacterAttributes({
  alma,
  corpo,
  mente,
  isOwner,
  onChange,
  onRoll,
}: CharacterAttributesProps) {
  const attrs = [
    { key: 'alma' as const, label: 'Alma', value: alma },
    { key: 'corpo' as const, label: 'Corpo', value: corpo },
    { key: 'mente' as const, label: 'Mente', value: mente },
  ];

  return (
    <section className={sheetCardClass}>
      <h2 className={sheetTitleClass}>Atributos</h2>
      <p className="inter mt-1 mb-4 text-sm text-gray-400">
        Valores principais e rolagem 2d6 + atributo
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {attrs.map((attr) => (
          <StatBlock
            key={attr.key}
            label={attr.label}
            value={attr.value}
            highlight
            editable={isOwner}
            onDecrement={() => onChange(attr.key, attr.value - 1)}
            onIncrement={() => onChange(attr.key, attr.value + 1)}
            onRoll={() => onRoll(attr.value, attr.label)}
          />
        ))}
      </div>
    </section>
  );
}
