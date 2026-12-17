import { useState } from 'react';
import { FiCheck, FiEdit2 } from 'react-icons/fi';
import StatBlock from './StatBlock';
import UndoToast from '../UndoToast';
import { sheetCardClass, sheetSecondaryBtnClass, sheetTitleClass } from './sheetClasses';

type AttributeKey = 'alma' | 'corpo' | 'mente';

type CharacterAttributesProps = {
  alma: number;
  corpo: number;
  mente: number;
  isOwner: boolean;
  onChange: (attr: AttributeKey, value: number) => void;
  onRoll: (value: number, name: string) => void;
};

type LastChange = { id: number; key: AttributeKey; label: string; from: number; to: number };

export default function CharacterAttributes({
  alma,
  corpo,
  mente,
  isOwner,
  onChange,
  onRoll,
}: CharacterAttributesProps) {
  // Attributes are locked during play; the owner opens them on purpose.
  const [isEditing, setIsEditing] = useState(false);
  const [lastChange, setLastChange] = useState<LastChange | null>(null);

  const attrs = [
    { key: 'alma' as const, label: 'Alma', value: alma },
    { key: 'corpo' as const, label: 'Corpo', value: corpo },
    { key: 'mente' as const, label: 'Mente', value: mente },
  ];

  const change = (key: AttributeKey, label: string, from: number, to: number) => {
    onChange(key, to);
    setLastChange((prev) =>
      // Consecutive taps on the same stat fold into one undo back to the first value.
      prev && prev.key === key
        ? { ...prev, id: prev.id + 1, to }
        : { id: (prev?.id ?? 0) + 1, key, label, from, to }
    );
  };

  const undo = () => {
    if (!lastChange) return;
    onChange(lastChange.key, lastChange.from);
    setLastChange(null);
  };

  const editing = isOwner && isEditing;

  return (
    <section className={sheetCardClass} aria-labelledby="attributes-title">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="attributes-title" className={sheetTitleClass}>
            Atributos
          </h2>
          <p className="inter mt-1 text-sm text-gray-400">
            {editing
              ? 'Ajuste os valores. Estresse e Ferimentos máximos acompanham.'
              : 'Cada rolagem é 2d6 + o atributo.'}
          </p>
        </div>
        {isOwner ? (
          <button
            type="button"
            onClick={() => {
              setIsEditing((v) => !v);
              setLastChange(null);
            }}
            aria-pressed={editing}
            className={`${sheetSecondaryBtnClass} min-h-11 shrink-0 ${
              editing ? 'border-gold text-gold' : ''
            }`}
          >
            {editing ? <FiCheck size={16} /> : <FiEdit2 size={16} />}
            {editing ? 'Concluir' : 'Editar atributos'}
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {attrs.map((attr) => (
          <StatBlock
            key={attr.key}
            label={attr.label}
            value={attr.value}
            editable={editing}
            onDecrement={() => change(attr.key, attr.label, attr.value, attr.value - 1)}
            onIncrement={() => change(attr.key, attr.label, attr.value, attr.value + 1)}
            onRoll={() => onRoll(attr.value, attr.label)}
          />
        ))}
      </div>

      {lastChange ? (
        <UndoToast
          key={lastChange.id}
          message={`${lastChange.label}: ${lastChange.from} → ${lastChange.to}`}
          onUndo={undo}
          onDismiss={() => setLastChange(null)}
        />
      ) : null}
    </section>
  );
}
