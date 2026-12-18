import { useId, useState, type ReactNode } from 'react';
import { FiLock, FiMinus, FiPlus } from 'react-icons/fi';
import type { Character } from '../../types';
import { ANO_ESCOLAR_OPTIONS, complementsBetween, listNames, nextComplementUnlock } from './utils';
import UndoToast from '../UndoToast';
import {
  sheetCardNestedClass,
  sheetIconBtnClass,
  sheetLabelClass,
  sheetNumberInputClass,
  sheetSelectClass,
  sheetTitleClass,
} from './sheetClasses';
import CustomDiceRoller from './CustomDiceRoller';
import GrowthMarks from './GrowthMarks';

type OverviewPanelProps = {
  character: Character;
  isOwner: boolean;
  isRollPublic: boolean;
  onInfoChange: (
    field: 'anoEscolar' | 'nivel' | 'idade' | 'dadosEmpenho',
    value: number | string
  ) => void;
  onForceSave: () => void;
  onCustomRoll: (
    dice1: number,
    dice2: number,
    modifier: number,
    total: number,
    isPublic: boolean
  ) => void;
  onGrowthChange: (
    track: 'fisico' | 'mental' | 'emocional',
    value: number
  ) => void;
};

const MIN_LEVEL = 1;
const MAX_LEVEL = 20;

export default function OverviewPanel({
  character,
  isOwner,
  isRollPublic,
  onInfoChange,
  onForceSave,
  onCustomRoll,
  onGrowthChange,
}: OverviewPanelProps) {
  const level = Math.max(MIN_LEVEL, character.nivel || MIN_LEVEL);
  const [levelChange, setLevelChange] = useState<{ id: number; from: number; message: string } | null>(
    null
  );
  const setLevel = (next: number) => {
    const to = Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, next));
    if (to === level) return;
    // Autosave picks it up like any other edit; complements follow the level.
    onInfoChange('nivel', to);
    const moved = complementsBetween(level, to);
    const what = moved.length
      ? to < level
        ? ` · sai${moved.length > 1 ? 'em' : ''} ${listNames(moved)}`
        : ` · entra${moved.length > 1 ? 'm' : ''} ${listNames(moved)}`
      : '';
    setLevelChange((prev) => ({
      id: Date.now(),
      // Repeated taps fold into one undo back to where they started.
      from: prev ? prev.from : level,
      message: `Nível ${to}${what}`,
    }));
  };
  const fieldId = useId();
  const next = nextComplementUnlock(level);
  const levelNote = next ? (
    <span className="inline-flex items-start gap-1.5 text-gray-300">
      <FiLock size={12} aria-hidden className="mt-0.5 shrink-0 text-lilac" />
      No nível {next.level}: {listNames(next.cards)}.
    </span>
  ) : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className={sheetTitleClass}>Informações básicas</h2>
        <p className="inter mt-1 mb-4 text-sm text-gray-400">
          Ano, nível, idade e dados de empenho
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoRow label="Ano escolar" htmlFor={isOwner ? `${fieldId}-ano` : undefined}>
            {isOwner ? (
              <select
                id={`${fieldId}-ano`}
                value={String(character.anoEscolar)}
                onChange={(e) => onInfoChange('anoEscolar', e.target.value)}
                onBlur={onForceSave}
                className={sheetSelectClass}
              >
                {ANO_ESCOLAR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <ValueText value={`${character.anoEscolar}`} />
            )}
          </InfoRow>

          <InfoRow label="Nível" note={levelNote}>
            {isOwner ? (
              // Steps, not free typing: a stray 0 or 1 would quietly lock chosen particles.
              <div className="flex items-center gap-2" role="group" aria-label="Nível">
                <button
                  type="button"
                  onClick={() => setLevel(level - 1)}
                  disabled={level <= MIN_LEVEL}
                  aria-label="Baixar nível"
                  className={sheetIconBtnClass}
                >
                  <FiMinus size={18} />
                </button>
                <output
                  aria-live="polite"
                  className="inter min-w-[2ch] text-center text-lg font-bold tabular-nums text-gold"
                >
                  {level}
                </output>
                <button
                  type="button"
                  onClick={() => setLevel(level + 1)}
                  disabled={level >= MAX_LEVEL}
                  aria-label="Subir nível"
                  className={sheetIconBtnClass}
                >
                  <FiPlus size={18} />
                </button>
              </div>
            ) : (
              <ValueText value={character.nivel} />
            )}
          </InfoRow>

          <InfoRow label="Idade" htmlFor={isOwner ? `${fieldId}-idade` : undefined}>
            {isOwner ? (
              <input
                id={`${fieldId}-idade`}
                type="number"
                value={character.idade}
                onChange={(e) =>
                  onInfoChange('idade', parseInt(e.target.value, 10) || 0)
                }
                onBlur={onForceSave}
                className={sheetNumberInputClass}
              />
            ) : (
              <ValueText value={character.idade} />
            )}
          </InfoRow>

          <InfoRow label="Dados de empenho" htmlFor={isOwner ? `${fieldId}-empenho` : undefined}>
            {isOwner ? (
              <input
                id={`${fieldId}-empenho`}
                type="number"
                value={character.dadosEmpenho}
                onChange={(e) =>
                  onInfoChange('dadosEmpenho', parseInt(e.target.value, 10) || 0)
                }
                onBlur={onForceSave}
                className={sheetNumberInputClass}
              />
            ) : (
              <ValueText value={character.dadosEmpenho} />
            )}
          </InfoRow>
        </div>
      </div>

      <div>
        <h2 className={sheetTitleClass}>Rolagem customizada</h2>
        <p className="inter mt-1 mb-4 text-sm text-gray-400">2d6 + modificador livre</p>
        <div className={sheetCardNestedClass}>
          <CustomDiceRoller onRoll={onCustomRoll} isPublic={isRollPublic} />
        </div>
      </div>

      <GrowthMarks
        marcos={character.marcosCrescimento}
        isOwner={isOwner}
        onChange={onGrowthChange}
      />

      {levelChange ? (
        <UndoToast
          key={levelChange.id}
          message={levelChange.message}
          onUndo={() => {
            onInfoChange('nivel', levelChange.from);
            setLevelChange(null);
          }}
          onDismiss={() => setLevelChange(null)}
        />
      ) : null}
    </div>
  );
}

function InfoRow({
  label,
  htmlFor,
  note,
  children,
}: {
  label: string;
  /** The field this row edits, so the label names it for screen readers. */
  htmlFor?: string;
  /** A line under the row, e.g. what the current value means. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={sheetCardNestedClass}>
      <div className="flex items-center justify-between gap-3">
        {htmlFor ? (
          <label htmlFor={htmlFor} className={sheetLabelClass}>
            {label}
          </label>
        ) : (
          <span className={sheetLabelClass}>{label}</span>
        )}
        {children}
      </div>
      {note ? <p className="inter mt-2 text-xs">{note}</p> : null}
    </div>
  );
}

function ValueText({ value }: { value: number | string }) {
  return (
    <span className="playfair-display text-xl font-bold tabular-nums text-soft-white">
      {value}
    </span>
  );
}
