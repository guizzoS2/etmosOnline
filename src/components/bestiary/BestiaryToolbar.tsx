import { FiPlus, FiSearch } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import {
  BESTIARY_SORT_OPTIONS,
  BESTIARY_TAGS,
  bestiaryInputClass,
  bestiaryLabelClass,
  bestiaryPanelClass,
  bestiaryPrimaryBtnClass,
  bestiarySelectClass,
} from './bestiaryClasses';

type BestiaryToolbarProps = {
  searchTerm: string;
  sortBy: string;
  selectedTags: string[];
  listSearch: string;
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onTagToggle: (tag: string) => void;
};

export default function BestiaryToolbar({
  searchTerm,
  sortBy,
  selectedTags,
  listSearch,
  onSearchChange,
  onSortChange,
  onTagToggle,
}: BestiaryToolbarProps) {
  return (
    <section className={`${bestiaryPanelClass} space-y-5`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
            Catálogo
          </p>
          <h1 className="playfair-display mt-1 text-3xl font-bold text-soft-white sm:text-4xl">
            Bestiário <span className="text-gold">da Comunidade</span>
          </h1>
        </div>
        <Link
          to="/bestiary/new"
          state={{ listSearch }}
          className={bestiaryPrimaryBtnClass}
        >
          <FiPlus size={18} />
          Nova Criatura
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label htmlFor="bestiary-search" className={bestiaryLabelClass}>
            Buscar
          </label>
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac" />
            <input
              id="bestiary-search"
              type="text"
              placeholder="Buscar por nome..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className={`${bestiaryInputClass} pl-10`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="bestiary-sort" className={bestiaryLabelClass}>
            Ordenar / filtrar
          </label>
          <select
            id="bestiary-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className={bestiarySelectClass}
          >
            {BESTIARY_SORT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <h4 className={bestiaryLabelClass}>Tags</h4>
        <div className="flex flex-wrap gap-2">
          {BESTIARY_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onTagToggle(tag)}
                className={`inter rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-gold/40 bg-lilac text-deep-purple'
                    : 'border-lilac/20 bg-[#1A1625] text-gray-300 hover:border-gold/40 hover:text-gold'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
