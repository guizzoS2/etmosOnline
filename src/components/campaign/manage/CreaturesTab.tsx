import { Link } from 'react-router-dom';
import { FiExternalLink, FiMinusCircle, FiPlus } from 'react-icons/fi';
import type { Creature } from '../../../types';
import {
  campaignPanelClass,
  campaignPrimaryBtnClass,
  campaignTitleClass,
  entityCardActionClass,
  entityCardClass,
  entityCardLinkClass,
} from '../campaignClasses';
import { useConfirm } from '../../../hooks/useConfirm';

type CreaturesTabProps = {
  campaignId: string;
  creatures: Creature[];
  onAdd: () => void;
  onRemove: (creatureId: string) => void;
};

/** Creatures the GM brought into the campaign. */
export default function CreaturesTab({
  campaignId,
  creatures,
  onAdd,
  onRemove,
}: CreaturesTabProps) {
  const { confirm, dialog } = useConfirm();

  return (
    <section className={campaignPanelClass}>
      {dialog}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className={campaignTitleClass}>Criaturas da campanha</h2>
        <button type="button" onClick={onAdd} className={campaignPrimaryBtnClass}>
          <FiPlus aria-hidden /> Adicionar criatura
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {creatures.map((creature) => {
          const handleRemoveClick = async () => {
            const ok = await confirm({
              title: `Tirar ${creature.nome} da campanha?`,
              description: 'A criatura sai desta campanha. Ela continua no bestiário.',
              confirmLabel: 'Tirar da campanha',
            });
            if (ok) onRemove(creature.id!);
          };

          return (
            <div key={creature.id} className={entityCardClass}>
              <div className="-mt-1 flex min-h-11 items-center justify-between gap-2">
                <Link
                  to={`/campaigns/${campaignId}/creatures/${creature.id}`}
                  className={`${entityCardLinkClass} inline-flex min-w-0 items-center gap-2`}
                >
                  <span className="truncate">{creature.nome}</span>
                  <FiExternalLink
                    size={14}
                    aria-hidden
                    className="shrink-0 text-gray-400 transition group-hover:text-soft-white"
                  />
                </Link>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleRemoveClick}
                    className={entityCardActionClass}
                    title="Tirar da campanha"
                    aria-label={`Tirar ${creature.nome} da campanha`}
                  >
                    <FiMinusCircle size={16} />
                  </button>
                </div>
              </div>
              <div className="inter text-xs text-gray-400">
                Nível {creature.nivel} • {creature.complexidade}
              </div>
            </div>
          );
        })}
        {creatures.length === 0 && (
          <p className="inter col-span-full text-gray-400">Nenhuma criatura adicionada.</p>
        )}
      </div>
    </section>
  );
}
