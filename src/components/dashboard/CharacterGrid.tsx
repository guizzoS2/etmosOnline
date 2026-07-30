import { useMemo, useState } from 'react';
import { FiPlusCircle, FiSearch } from 'react-icons/fi';
import type { Character } from '../../types';
import CharacterCard from './CharacterCard';

type CharacterGridProps = {
  characters: Character[];
  loading: boolean;
  characterLimit: number;
  onCreate: () => void;
  onOpen: (character: Character) => void;
  onDelete: (character: Character) => void;
};

export default function CharacterGrid({
  characters,
  loading,
  characterLimit,
  onCreate,
  onOpen,
  onDelete,
}: CharacterGridProps) {
  const [search, setSearch] = useState('');
  const atLimit = characters.length >= characterLimit;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter((c) => c.nome.toLowerCase().includes(q));
  }, [characters, search]);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="playfair-display text-2xl font-bold text-gold">Meus Personagens</h2>
          <p className="inter mt-1 text-sm text-gray-300">
            {characters.length}/{characterLimit} personagens criados
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <FiSearch
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lilac"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar personagem..."
            className="inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] py-2.5 pl-10 pr-3 text-sm text-soft-white placeholder-gray-500 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
          />
        </div>
      </div>

      {loading ? (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-busy="true"
        >
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl"
            />
          ))}
        </div>
      ) : (
        <>
          {filtered.length === 0 && search.trim() ? (
            <p className="inter mb-4 rounded-xl border border-lilac/20 bg-[#110E1B] px-4 py-8 text-center text-sm text-gray-400 shadow-xl">
              Nenhum personagem encontrado para esta busca.
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                onOpen={onOpen}
                onDelete={onDelete}
              />
            ))}

            <button
              type="button"
              onClick={() => {
                if (atLimit) {
                  window.alert(
                    `Você atingiu o limite máximo de ${characterLimit} personagens.`
                  );
                  return;
                }
                onCreate();
              }}
              disabled={atLimit}
              className={`inter flex min-h-[18rem] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 shadow-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                atLimit
                  ? 'cursor-not-allowed border-lilac/10 bg-[#110E1B]/60 text-gray-500'
                  : 'border-lilac/30 bg-[#110E1B] text-gray-300 hover:border-gold hover:text-gold'
              }`}
            >
              <FiPlusCircle size={36} aria-hidden />
              <span className="font-semibold">
                {atLimit ? 'Limite de Personagens Atingido' : 'Criar Personagem'}
              </span>
              {atLimit ? (
                <span className="text-xs text-gray-500">
                  {characters.length}/{characterLimit} slots usados
                </span>
              ) : null}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
