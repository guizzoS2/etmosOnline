import { useState } from 'react';
import { Link } from 'react-router-dom';
import UndoToast from '../UndoToast';
import {
  FiChevronLeft,
  FiEdit2,
  FiGrid,
  FiSave,
  FiX,
} from 'react-icons/fi';
import ResourceBar from './ResourceBar';
import SaveIndicator from './SaveIndicator';
import type { AutoSaveStatus } from '../../hooks/useAutoSave';
import {
  resourceMaxima,
  getEstresseCondition,
  getFerimentosCondition,
} from './utils';
import type { Character } from '../../types';
import {
  sheetInputClass,
  sheetSecondaryBtnClass,
} from './sheetClasses';


type CharacterHeaderProps = {
  character: Character;
  backLink: string;
  /** Where Voltar goes, read out to screen readers ("Voltar para A Torre de Vidro"). */
  backLabel: string;
  /** The campaign this character sits at, if any: shown as a way back to the table. */
  campaign?: { id: string; name: string } | null;
  isOwner: boolean;
  isEditingName: boolean;
  tempName: string;
  saveStatus: AutoSaveStatus;
  lastSavedAt: Date | null;
  onTempNameChange: (value: string) => void;
  onNameEdit: () => void;
  onNameSave: () => void;
  onNameCancel: () => void;
  onForceSave: () => void;
  onIncrementResource: (type: 'estresse' | 'ferimentos') => void;
  onDecrementResource: (type: 'estresse' | 'ferimentos') => void;
  onOpenThreshold: (type: 'estresse' | 'ferimentos') => void;
};

export default function CharacterHeader({
  character,
  backLink,
  backLabel,
  campaign = null,
  isOwner,
  isEditingName,
  tempName,
  saveStatus,
  lastSavedAt,
  onTempNameChange,
  onNameEdit,
  onNameSave,
  onNameCancel,
  onForceSave,
  onIncrementResource,
  onDecrementResource,
  onOpenThreshold,
}: CharacterHeaderProps) {
  /** The last Estresse/Ferimentos change, offered back; repeated taps on one bar fold together. */
  const [lastResource, setLastResource] = useState<{
    id: number;
    kind: 'estresse' | 'ferimentos';
    label: string;
    from: number;
    to: number;
  } | null>(null);

  const stepResource = (
    kind: 'estresse' | 'ferimentos',
    label: string,
    current: number,
    delta: 1 | -1
  ) => {
    if (delta > 0) onIncrementResource(kind);
    else onDecrementResource(kind);
    const to = Math.max(0, current + delta);
    setLastResource((prev) =>
      prev && prev.kind === kind
        ? { ...prev, id: prev.id + 1, to }
        : { id: (prev?.id ?? 0) + 1, kind, label, from: current, to }
    );
  };

  const undoResource = () => {
    if (!lastResource) return;
    const { kind, from, to } = lastResource;
    const step = to > from ? onDecrementResource : onIncrementResource;
    for (let i = 0; i < Math.abs(to - from); i++) step(kind);
    setLastResource(null);
  };

  const { estresse: maxEstresse, ferimentos: maxFerimentos } = resourceMaxima(character);

  return (
    <header className="space-y-4">
      <div className="rounded-2xl border border-gold/20 bg-[#110E1B] p-4 shadow-2xl sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Link
              to={backLink}
              className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
              title={backLabel}
              aria-label={backLabel}
            >
              <FiChevronLeft size={20} aria-hidden />
            </Link>

            <div className="min-w-0 flex-1">
              <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
                Ficha de personagem
              </p>

              {isEditingName ? (
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => onTempNameChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onNameSave();
                    if (e.key === 'Escape') onNameCancel();
                  }}
                  className={`${sheetInputClass} playfair-display mt-2 text-2xl font-bold sm:text-3xl`}
                  aria-label="Nome do personagem"
                  autoFocus
                />
              ) : (
                <h1 className="playfair-display mt-1 truncate text-2xl font-bold text-soft-white sm:text-3xl md:text-4xl">
                  {character.nome}
                </h1>
              )}

              <p className="inter mt-1 text-sm text-gray-300">
                Ano {character.anoEscolar}
                <span aria-hidden className="mx-2 text-lilac/70">
                  ·
                </span>
                Nível <span className="font-semibold text-soft-white">{character.nivel}</span>
                <span aria-hidden className="mx-2 text-lilac/70">
                  ·
                </span>
                {character.idade} anos
              </p>
              {campaign ? (
                <Link
                  to={`/campaigns/${campaign.id}`}
                  className="inter mt-2 inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-lilac/30 px-3 text-sm text-gray-300 transition-colors hover:border-lilac/70 hover:text-soft-white"
                >
                  <FiGrid size={14} aria-hidden className="shrink-0 text-lilac" />
                  <span className="truncate">
                    Na mesa: <span className="font-semibold text-soft-white">{campaign.name}</span>
                  </span>
                </Link>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">

            {isOwner && !isEditingName ? (
              <button
                type="button"
                onClick={onNameEdit}
                aria-label="Renomear personagem"
                className={`${sheetSecondaryBtnClass} min-h-11`}
              >
                <FiEdit2 size={16} />
                <span className="hidden sm:inline">Renomear</span>
              </button>
            ) : null}

            {isOwner && isEditingName ? (
              <>
                <button
                  type="button"
                  onClick={onNameSave}
                  aria-label="Salvar nome"
                  className="inter inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg bg-lilac px-3 py-2 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold sm:px-4"
                >
                  <FiSave size={16} aria-hidden />
                  <span className="hidden sm:inline">Salvar</span>
                </button>
                <button
                  type="button"
                  onClick={onNameCancel}
                  aria-label="Cancelar renomear"
                  className={`${sheetSecondaryBtnClass} min-h-11 min-w-11`}
                >
                  <FiX size={16} aria-hidden />
                  <span className="hidden sm:inline">Cancelar</span>
                </button>
              </>
            ) : null}

            {isOwner ? (
              <SaveIndicator status={saveStatus} lastSavedAt={lastSavedAt} onRetry={onForceSave} />
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ResourceBar
          type="estresse"
          current={character.fadiga.current}
          max={maxEstresse}
          label="Estresse"
          fillClass="fill-yellow-500"
          condition={getEstresseCondition(character.fadiga.current, maxEstresse)}
          onIncrement={() => stepResource('estresse', 'Estresse', character.fadiga.current, 1)}
          onDecrement={() => stepResource('estresse', 'Estresse', character.fadiga.current, -1)}
          onOpenConfig={() => onOpenThreshold('estresse')}
          isOwner={isOwner}
          formulaHint="Máximo = 4 + Alma"
        />
        <ResourceBar
          type="ferimentos"
          current={character.ferimentos.current}
          max={maxFerimentos}
          label="Ferimentos"
          fillClass="fill-red-500"
          condition={getFerimentosCondition(character.ferimentos.current, maxFerimentos)}
          onIncrement={() => stepResource('ferimentos', 'Ferimentos', character.ferimentos.current, 1)}
          onDecrement={() => stepResource('ferimentos', 'Ferimentos', character.ferimentos.current, -1)}
          onOpenConfig={() => onOpenThreshold('ferimentos')}
          isOwner={isOwner}
          formulaHint="Máximo = 4 + Corpo÷2"
        />
      </div>
      {lastResource ? (
        <UndoToast
          key={lastResource.id}
          message={`${lastResource.label}: ${lastResource.from} → ${lastResource.to}`}
          onUndo={undoResource}
          onDismiss={() => setLastResource(null)}
        />
      ) : null}
    </header>
  );
}
