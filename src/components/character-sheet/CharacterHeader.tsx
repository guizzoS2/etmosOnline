import { Link } from 'react-router-dom';
import {
  FiChevronLeft,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiSave,
  FiX,
} from 'react-icons/fi';
import ResourceBar from './ResourceBar';
import SaveIndicator from './SaveIndicator';
import type { AutoSaveStatus } from '../../hooks/useAutoSave';
import {
  calculateMaxEstresse,
  calculateMaxFerimentos,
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
  isOwner: boolean;
  isEditingName: boolean;
  tempName: string;
  isRollPublic: boolean;
  saveStatus: AutoSaveStatus;
  lastSavedAt: Date | null;
  onTempNameChange: (value: string) => void;
  onNameEdit: () => void;
  onNameSave: () => void;
  onNameCancel: () => void;
  onToggleRollPublic: () => void;
  onForceSave: () => void;
  onIncrementResource: (type: 'estresse' | 'ferimentos') => void;
  onDecrementResource: (type: 'estresse' | 'ferimentos') => void;
  onOpenThreshold: (type: 'estresse' | 'ferimentos') => void;
};

export default function CharacterHeader({
  character,
  backLink,
  isOwner,
  isEditingName,
  tempName,
  isRollPublic,
  saveStatus,
  lastSavedAt,
  onTempNameChange,
  onNameEdit,
  onNameSave,
  onNameCancel,
  onToggleRollPublic,
  onForceSave,
  onIncrementResource,
  onDecrementResource,
  onOpenThreshold,
}: CharacterHeaderProps) {
  const maxEstresse = calculateMaxEstresse(
    character.atributos.alma,
    character.fadiga.modifier || 0
  );
  const maxFerimentos = calculateMaxFerimentos(
    character.atributos.corpo,
    character.ferimentos.modifier || 0
  );

  return (
    <header className="space-y-4">
      <div className="rounded-2xl border border-gold/20 bg-[#110E1B] p-4 shadow-2xl sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Link
              to={backLink}
              className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
              title="Voltar"
            >
              <FiChevronLeft size={20} />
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
                  autoFocus
                />
              ) : (
                <h1 className="playfair-display mt-1 truncate text-2xl font-bold text-soft-white sm:text-3xl md:text-4xl">
                  {character.nome}
                </h1>
              )}

              <p className="inter mt-1 text-sm text-gray-300">
                Ano {character.anoEscolar}
                <span className="mx-2 text-lilac/50">·</span>
                Nível <span className="text-gold font-semibold">{character.nivel}</span>
                <span className="mx-2 text-lilac/50">·</span>
                {character.idade} anos
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {character.campaignId ? (
              <button
                type="button"
                onClick={onToggleRollPublic}
                aria-label={`Quem vê as rolagens: ${isRollPublic ? 'todos' : 'só o Mestre'}. Trocar.`}
                className={`${sheetSecondaryBtnClass} min-h-11`}
              >
                {isRollPublic ? <FiEye size={16} /> : <FiEyeOff size={16} />}
                {isRollPublic ? 'Todos veem' : 'Só o Mestre'}
              </button>
            ) : null}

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
                  className="inter inline-flex items-center gap-2 rounded-lg bg-lilac px-4 py-2 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold"
                >
                  <FiSave size={16} />
                  <span className="hidden sm:inline">Salvar</span>
                </button>
                <button type="button" onClick={onNameCancel} className={sheetSecondaryBtnClass}>
                  <FiX size={16} />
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
          onIncrement={() => onIncrementResource('estresse')}
          onDecrement={() => onDecrementResource('estresse')}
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
          onIncrement={() => onIncrementResource('ferimentos')}
          onDecrement={() => onDecrementResource('ferimentos')}
          onOpenConfig={() => onOpenThreshold('ferimentos')}
          isOwner={isOwner}
          formulaHint="Máximo = 4 + Corpo÷2"
        />
      </div>
    </header>
  );
}
