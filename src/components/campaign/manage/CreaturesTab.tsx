import { useNavigate } from 'react-router-dom';
import { FiExternalLink, FiPlus, FiTrash2 } from 'react-icons/fi';
import type { Creature } from '../../../types';
import {
  campaignPanelClass,
  campaignPrimaryBtnClass,
  campaignTitleClass,
  entityCardClass,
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
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();

  return (
    <section className={campaignPanelClass}>
      {dialog}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onAdd} className={campaignPrimaryBtnClass}>
          <FiPlus /> Adicionar Criatura
        </button>
      </div>
      <h2 className={`${campaignTitleClass} mb-4`}>Criaturas da Campanha</h2>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {creatures.map((creature) => {
          const handleCreatureClick = () => {
            navigate(`/campaigns/${campaignId}/creatures/${creature.id}`);
          };

          const handleRemoveClick = async (e: React.MouseEvent) => {
            e.stopPropagation();
            const ok = await confirm({
              title: `Tirar ${creature.nome} da campanha?`,
              description: 'A criatura sai desta campanha. Ela continua no bestiário.',
              confirmLabel: 'Tirar da campanha',
            });
            if (ok) onRemove(creature.id!);
          };

          return (
            <div key={creature.id} onClick={handleCreatureClick} className={entityCardClass}>
              <div className="mb-1 flex items-start justify-between">
                <h4 className="inter text-sm font-bold text-gold lg:text-base">{creature.nome}</h4>
                <div className="flex items-center gap-1">
                  <div
                    className="rounded-full p-1 text-gray-400 opacity-100 transition group-hover:text-soft-white lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                    title="Abrir ficha"
                  >
                    <FiExternalLink size={14} />
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveClick}
                    className="rounded-full p-1 text-red-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 lg:p-2 lg:opacity-0 lg:group-hover:opacity-100"
                    title="Remover Criatura"
                    aria-label={`Tirar ${creature.nome} da campanha`}
                  >
                    <FiTrash2 size={14} />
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
