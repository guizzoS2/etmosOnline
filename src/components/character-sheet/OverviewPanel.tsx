import type { ReactNode } from 'react';
import type { Character } from '../../types';
import {
  ANO_ESCOLAR_OPTIONS,
} from './utils';
import {
  sheetCardNestedClass,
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

export default function OverviewPanel({
  character,
  isOwner,
  isRollPublic,
  onInfoChange,
  onForceSave,
  onCustomRoll,
  onGrowthChange,
}: OverviewPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className={sheetTitleClass}>Informações básicas</h2>
        <p className="inter mt-1 mb-4 text-sm text-gray-400">
          Ano, nível, idade e dados de empenho
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoRow label="Ano escolar">
            {isOwner ? (
              <select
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

          <InfoRow label="Nível">
            {isOwner ? (
              <input
                type="number"
                value={character.nivel}
                onChange={(e) =>
                  onInfoChange('nivel', parseInt(e.target.value, 10) || 0)
                }
                onBlur={onForceSave}
                className={sheetNumberInputClass}
              />
            ) : (
              <ValueText value={character.nivel} />
            )}
          </InfoRow>

          <InfoRow label="Idade">
            {isOwner ? (
              <input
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

          <InfoRow label="Dados de empenho">
            {isOwner ? (
              <input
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
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={`${sheetCardNestedClass} flex items-center justify-between gap-3`}>
      <span className={sheetLabelClass}>{label}</span>
      {children}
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
