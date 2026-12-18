import { useMemo, useState } from 'react';
import { FiCheck, FiEdit2, FiLock, FiSearch, FiX } from 'react-icons/fi';
import { magicCardsData } from '../../lib/magicCardsData';
import { preloadParticleImages } from '../../lib/imageUtils';
import { sheetLabelClass, sheetSecondaryBtnClass, sheetTitleClass } from './sheetClasses';
import { listNames, nextComplementUnlock } from './utils';

type Card = {
  id: string;
  name: string;
  abbr: string;
  requiredLevel?: number;
};

type CategoryKey = keyof typeof magicCardsData;

const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'funcoes', label: 'Funções' },
  { key: 'objetos', label: 'Objetos' },
  { key: 'caracteristicas', label: 'Características' },
  { key: 'complementos', label: 'Complementos' },
];

const imageFor = preloadParticleImages();

/** Accent- and case-insensitive match on name or abbreviation. */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Lets long names like "Círculo/Redoma/Esfera" wrap after each slash. */
const breakable = (name: string) => name.replace(/\//g, '/\u200B');

const isLocked = (card: Card, level: number) => Boolean(card.requiredLevel && card.requiredLevel > level);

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
  const selected = useMemo(() => new Set(selectedCards), [selectedCards]);

  const chosenByCategory = CATEGORIES.map((cat) => ({
    ...cat,
    cards: (magicCardsData[cat.key] as Card[]).filter(
      (c) => selected.has(c.id) && !isLocked(c, characterLevel)
    ),
  }));
  const total = chosenByCategory.reduce((n, c) => n + c.cards.length, 0);
  const editing = isOwner && editMode;
  // Complements follow the level on their own; say what the next one brings.
  const next = nextComplementUnlock(characterLevel);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className={sheetTitleClass}>Partículas mágicas</h2>
          <p className="inter mt-1 text-sm text-gray-400">
            {total === 0
              ? 'Nenhuma escolhida ainda.'
              : `${total} escolhida${total !== 1 ? 's' : ''} · Função → Objeto → Característica (+ complemento)`}
          </p>
        </div>
        {isOwner ? (
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            aria-pressed={editing}
            className={`${sheetSecondaryBtnClass} min-h-11 ${editing ? 'border-gold text-gold' : ''}`}
          >
            {editing ? <FiCheck size={16} /> : <FiEdit2 size={16} />}
            {editing ? 'Concluir' : 'Escolher partículas'}
          </button>
        ) : null}
      </div>

      {next ? (
        <p className="inter flex items-start gap-2 text-sm text-gray-300">
          <FiLock size={14} aria-hidden className="mt-0.5 shrink-0 text-lilac" />
          <span>
            Complementos seguem o nível. No nível {next.level} {next.cards.length > 1 ? 'entram' : 'entra'}{' '}
            <span className="text-soft-white">{listNames(next.cards)}</span>.
          </span>
        </p>
      ) : null}

      {editing ? (
        <MagicPicker selected={selected} characterLevel={characterLevel} onToggle={onToggle} />
      ) : total === 0 ? (
        <p className="inter rounded-lg border border-dashed border-lilac/25 px-4 py-6 text-center text-sm text-gray-400">
          {isOwner
            ? 'Use “Escolher partículas” para montar o grimório deste personagem.'
            : 'Este personagem ainda não tem partículas.'}
        </p>
      ) : (
        <div className="space-y-5">
          {chosenByCategory
            .filter((cat) => cat.cards.length > 0)
            .map((cat) => (
              <section key={cat.key} aria-label={cat.label}>
                <h3 className={`${sheetLabelClass} mb-2`}>
                  {cat.label} <span className="text-gray-400">· {cat.cards.length}</span>
                </h3>
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
                  {cat.cards.map((card) => (
                    <li key={card.id}>
                      <img
                        src={imageFor[card.id]}
                        alt={`${card.name} (${card.abbr})`}
                        title={`${card.name} (${card.abbr})`}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[601/874] w-full rounded-lg border border-lilac/20 bg-[#1A1625] object-cover"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}

function MagicPicker({
  selected,
  characterLevel,
  onToggle,
}: {
  selected: Set<string>;
  characterLevel: number;
  onToggle: (cardId: string) => void;
}) {
  const [tab, setTab] = useState<CategoryKey>('funcoes');
  const [query, setQuery] = useState('');
  const q = fold(query.trim());

  // A search looks across every category; otherwise the open tab is shown.
  const visible: Card[] = q
    ? CATEGORIES.flatMap((c) => magicCardsData[c.key] as Card[]).filter(
        (c) => fold(c.name).includes(q) || fold(c.abbr).includes(q)
      )
    : (magicCardsData[tab] as Card[]);

  const countIn = (key: CategoryKey) =>
    (magicCardsData[key] as Card[]).filter((c) => selected.has(c.id) && !isLocked(c, characterLevel)).length;

  return (
    <div className="space-y-3">
      <div className="relative">
        <FiSearch
          size={16}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <label htmlFor="particle-search" className="sr-only">
          Buscar partícula
        </label>
        <input
          id="particle-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou sigla"
          className="inter min-h-11 w-full rounded-lg border border-lilac/30 bg-[#0D0B14] pl-9 pr-10 text-soft-white placeholder-gray-400 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-gray-400 hover:text-soft-white"
          >
            <FiX size={16} />
          </button>
        ) : null}
      </div>

      {!q ? (
        <div role="group" aria-label="Categoria" className="grid grid-cols-2 gap-1 sm:flex">
          {CATEGORIES.map((cat) => {
            const active = cat.key === tab;
            const n = countIn(cat.key);
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(cat.key)}
                className={`inter min-h-11 rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac ${
                  active
                    ? 'border-gold/40 bg-[#1A1625] text-gold'
                    : 'border-transparent text-gray-300 hover:bg-[#1A1625]/60 hover:text-soft-white'
                }`}
              >
                {cat.label}
                {n > 0 ? <span className="ml-1.5 tabular-nums text-lilac">{n}</span> : null}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="inter text-sm text-gray-400" aria-live="polite">
          {visible.length === 0
            ? `Nada encontrado para “${query.trim()}”.`
            : `${visible.length} resultado${visible.length !== 1 ? 's' : ''} em todas as categorias`}
        </p>
      )}

      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
      >
        {visible.map((card) => {
          const on = selected.has(card.id);
          const locked = isLocked(card, characterLevel);
          return (
            <button
              key={card.id}
              type="button"
              aria-pressed={on}
              disabled={locked}
              onClick={() => onToggle(card.id)}
              className={`inter flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac ${
                locked
                  ? 'cursor-not-allowed border-lilac/10 text-gray-400'
                  : on
                    ? 'border-gold/60 bg-gold/10 text-soft-white'
                    : 'border-lilac/20 bg-[#0D0B14] text-gray-200 hover:border-lilac/50'
              }`}
            >
              <span
                aria-hidden
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                  on && !locked ? 'border-gold bg-gold text-deep-purple' : 'border-lilac/40'
                }`}
              >
                {locked ? <FiLock size={11} /> : on ? <FiCheck size={13} /> : null}
              </span>
              <span className="min-w-0">
                {breakable(card.name)} <span className={locked ? '' : 'text-lilac'}>{card.abbr}</span>
                {locked ? (
                  <span className="block text-xs">Nível {card.requiredLevel}</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
