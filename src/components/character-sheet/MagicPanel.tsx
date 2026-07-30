import { useState } from 'react';
import { FiSettings } from 'react-icons/fi';
import { magicCardsData } from '../../lib/magicCardsData';
import {
  sheetCardNestedClass,
  sheetLabelClass,
  sheetSecondaryBtnClass,
  sheetTitleClass,
} from './sheetClasses';

type MagicCard = {
  id: string;
  name: string;
  abbr: string;
  requiredLevel?: number;
};

type MagicPanelProps = {
  selectedCards: string[];
  characterLevel: number;
  isOwner: boolean;
  onToggle: (cardId: string) => void;
};

export default function MagicPanel({
  selectedCards,
  characterLevel,
  isOwner,
  onToggle,
}: MagicPanelProps) {
  const [editMode, setEditMode] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={sheetTitleClass}>Partículas mágicas</h2>
          <p className="inter mt-1 text-sm text-gray-400">
            Função → Objeto → Característica (+ complemento)
          </p>
        </div>
        {isOwner ? (
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={sheetSecondaryBtnClass}
          >
            <FiSettings size={16} />
            {editMode ? 'Concluir edição' : 'Editar partículas'}
          </button>
        ) : null}
      </div>

      {editMode ? (
        <>
          <MagicSelector
            title="Funções"
            cards={magicCardsData.funcoes}
            selectedCards={selectedCards}
            onToggle={onToggle}
          />
          <MagicSelector
            title="Objetos"
            cards={magicCardsData.objetos}
            selectedCards={selectedCards}
            onToggle={onToggle}
          />
          <MagicSelector
            title="Características"
            cards={magicCardsData.caracteristicas}
            selectedCards={selectedCards}
            onToggle={onToggle}
          />
          <MagicSelector
            title="Complementos"
            cards={magicCardsData.complementos}
            selectedCards={selectedCards}
            onToggle={onToggle}
            characterLevel={characterLevel}
            isComplements
          />
        </>
      ) : (
        <>
          <MagicViewer title="Funções" cards={magicCardsData.funcoes} selectedCards={selectedCards} />
          <MagicViewer title="Objetos" cards={magicCardsData.objetos} selectedCards={selectedCards} />
          <MagicViewer
            title="Características"
            cards={magicCardsData.caracteristicas}
            selectedCards={selectedCards}
          />
          <MagicViewer
            title="Complementos"
            cards={magicCardsData.complementos}
            selectedCards={selectedCards}
            characterLevel={characterLevel}
            isComplements
          />
        </>
      )}
    </div>
  );
}

function MagicViewer({
  title,
  cards,
  selectedCards,
  characterLevel,
  isComplements = false,
}: {
  title: string;
  cards: MagicCard[];
  selectedCards: string[];
  characterLevel?: number;
  isComplements?: boolean;
}) {
  const available = isComplements && characterLevel
    ? cards.filter((c) => !c.requiredLevel || c.requiredLevel <= characterLevel)
    : cards;
  const selected = available.filter((c) => selectedCards.includes(c.id));

  return (
    <div>
      <h3 className={`${sheetLabelClass} mb-3`}>{title}</h3>
      {selected.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {selected.map((card) => (
            <div key={card.id} className={sheetCardNestedClass}>
              <span className="inter text-sm text-soft-white">
                {card.name}{' '}
                <span className="text-lilac">({card.abbr})</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="inter text-sm text-gray-500">Nenhuma partícula selecionada</p>
      )}
    </div>
  );
}

function MagicSelector({
  title,
  cards,
  selectedCards,
  onToggle,
  characterLevel,
  isComplements = false,
}: {
  title: string;
  cards: MagicCard[];
  selectedCards: string[];
  onToggle: (cardId: string) => void;
  characterLevel?: number;
  isComplements?: boolean;
}) {
  const available = isComplements && characterLevel
    ? cards.filter((c) => !c.requiredLevel || c.requiredLevel <= characterLevel)
    : cards;

  return (
    <div>
      <h3 className={`${sheetLabelClass} mb-3`}>{title}</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {available.map((card) => {
          const checked = selectedCards.includes(card.id);
          return (
            <label
              key={card.id}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors ${
                checked
                  ? 'border-gold/40 bg-[#1A1625]'
                  : 'border-lilac/20 bg-[#0D0B14] hover:border-lilac/40'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(card.id)}
                className="h-4 w-4 rounded border-lilac/40 bg-[#0D0B14] text-gold focus:ring-gold"
              />
              <span className="inter text-sm text-soft-white">
                {card.name} <span className="text-lilac">({card.abbr})</span>
              </span>
            </label>
          );
        })}
      </div>
      {isComplements && characterLevel ? (
        <p className="inter mt-2 text-xs text-gray-500">
          Nível {characterLevel}: {available.length} complemento
          {available.length !== 1 ? 's' : ''} disponível
          {available.length !== 1 ? 'eis' : ''}
        </p>
      ) : null}
    </div>
  );
}
