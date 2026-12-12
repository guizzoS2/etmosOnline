import { useState } from 'react';
import type { Creature } from '../../../types';
import Modal from '../../Modal';
import { campaignPrimaryBtnClass } from '../campaignClasses';

type AddCreatureModalProps = {
  isOpen: boolean;
  myCreatures: Creature[];
  favoritedCreatures: Creature[];
  campaignCreatureIds: string[];
  onAdd: (creatureId: string) => void;
  onClose: () => void;
};

/** Picks a creature from the GM's own or favorited ones. */
export default function AddCreatureModal({
  isOpen,
  myCreatures,
  favoritedCreatures,
  campaignCreatureIds,
  onAdd,
  onClose,
}: AddCreatureModalProps) {
  const [creatureModalTab, setCreatureModalTab] = useState<'my' | 'favorites'>('my');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Adicionar Criatura à Campanha">
      <div className="w-full">
        <div className="border-b border-lilac/20">
          <nav className="-mb-px flex space-x-6" aria-label="Tabs">
            <button
              type="button"
              onClick={() => setCreatureModalTab('my')}
              className={`whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition-colors ${
                creatureModalTab === 'my'
                  ? 'border-gold text-gold'
                  : 'border-transparent text-gray-400 hover:border-lilac/30 hover:text-soft-white'
              }`}
            >
              Minhas Criaturas
            </button>
            <button
              type="button"
              onClick={() => setCreatureModalTab('favorites')}
              className={`whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition-colors ${
                creatureModalTab === 'favorites'
                  ? 'border-gold text-gold'
                  : 'border-transparent text-gray-400 hover:border-lilac/30 hover:text-soft-white'
              }`}
            >
              Favoritadas
            </button>
          </nav>
        </div>

        <div className="mt-4 max-h-96 space-y-3 overflow-y-auto">
          {creatureModalTab === 'my' &&
            myCreatures.map((creature) => (
              <CreatureListItem
                key={creature.id}
                creature={creature}
                onAdd={() => onAdd(creature.id!)}
                campaignCreatureIds={campaignCreatureIds}
              />
            ))}
          {creatureModalTab === 'favorites' &&
            favoritedCreatures.map((creature) => (
              <CreatureListItem
                key={creature.id}
                creature={creature}
                onAdd={() => onAdd(creature.id!)}
                campaignCreatureIds={campaignCreatureIds}
              />
            ))}
        </div>
      </div>
    </Modal>
  );
}

function CreatureListItem({
  creature,
  onAdd,
  campaignCreatureIds,
}: {
  creature: Creature;
  onAdd: () => void;
  campaignCreatureIds: string[];
}) {
  const isAdded = campaignCreatureIds.includes(creature.id!);

  return (
    <div className="flex items-center justify-between rounded-lg border border-lilac/15 bg-[#1A1625] p-3">
      <div>
        <p className="inter font-semibold text-gold">{creature.nome}</p>
        <p className="inter text-xs text-gray-400">Nível {creature.nivel}</p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        disabled={isAdded}
        className={`${campaignPrimaryBtnClass} px-3 py-1 text-sm disabled:cursor-not-allowed disabled:bg-[#1A1625] disabled:text-gray-500`}
      >
        {isAdded ? 'Adicionado' : 'Adicionar'}
      </button>
    </div>
  );
}
