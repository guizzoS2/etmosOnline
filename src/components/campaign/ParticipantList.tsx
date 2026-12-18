import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiMoreVertical, FiPlus, FiUserMinus } from 'react-icons/fi';
import type { Character } from '../../types';
import { useConfirm } from '../../hooks/useConfirm';
import { resourceMaxima } from '../character-sheet/utils';

type ParticipantListProps = {
  characters: Character[];
  isOwner: boolean;
  currentUserId: string | undefined;
  onAddCharacter: () => void;
  onRemoveCharacter: (characterId: string) => void;
  /** The GM's NPCs in this campaign: marked, listed after the players, health kept from players. */
  npcIds?: string[];
};

/** "NPC" next to a name. */
function NpcBadge() {
  return (
    <span className="inter shrink-0 rounded border border-lilac/40 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-lilac">
      NPC
    </span>
  );
}

/** Characters in the campaign, as cards on mobile and a table on desktop. */
export default function ParticipantList({
  characters,
  isOwner,
  currentUserId,
  onAddCharacter,
  onRemoveCharacter,
  npcIds = [],
}: ParticipantListProps) {
  const isNpc = (c: Character) => npcIds.includes(c.id!);
  // Players first, then NPCs; each keeps the order it came in.
  const ordered = [...characters].sort((a, b) => Number(isNpc(a)) - Number(isNpc(b)));
  const hasOwnCharacter = characters.some((c) => c.userId === currentUserId && !isNpc(c));
  /** Players see an NPC's name, not how hurt or stressed it is. */
  const showsHealth = (c: Character) => isOwner || !isNpc(c);
  const { confirm, dialog } = useConfirm();
  /** Phone: the card whose options (remove) are showing. */
  const [openOptions, setOpenOptions] = useState<string | null>(null);

  /** Taking a character off the table never deletes the sheet. */
  const requestRemove = async (character: Character) => {
    const own = character.userId === currentUserId;
    const ok = await confirm(
      own
        ? {
            title: `Tirar ${character.nome} da campanha?`,
            description: 'Seu personagem sai desta mesa. A ficha continua salva no seu painel.',
            confirmLabel: 'Tirar da campanha',
          }
        : {
            title: `Remover ${character.nome} da campanha?`,
            description:
              'O personagem sai desta mesa. A ficha continua na conta do jogador e pode voltar depois.',
            confirmLabel: 'Remover da campanha',
          }
    );
    if (ok) onRemoveCharacter(character.id!);
  };

  return (
    <div className="bg-[#1A1625] rounded-lg p-3 lg:p-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 mb-4">
        <h3 className="text-lg font-bold text-gold">Personagens na Campanha</h3>
        <button
          type="button"
          onClick={onAddCharacter}
          className={`inter flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors sm:justify-start ${
            // Once you have someone at the table, adding another is no longer the main thing to do.
            hasOwnCharacter
              ? 'border border-lilac/40 bg-[#110E1B] text-soft-white hover:border-gold hover:text-gold'
              : 'bg-lilac text-deep-purple hover:bg-gold'
          }`}
        >
          <FiPlus size={16} aria-hidden />
          Adicionar personagem
        </button>
      </div>

      {/* Mobile Card View */}
      <div className="block lg:hidden space-y-3">
        {ordered.map((character) => {
          const isUserCharacter = character.userId === currentUserId;
          const canViewSheet = isUserCharacter || isOwner;
          const canRemove = isOwner || isUserCharacter;
          const optionsOpen = openOptions === character.id;

          return (
            <article
              key={character.id}
              className={`relative rounded-lg border border-lilac/15 bg-[#1A1625] p-3 transition-colors ${
                canViewSheet ? 'hover:border-gold/30' : ''
              }`}
            >
              <div className="mb-2 flex min-h-11 items-center justify-between gap-2">
                {canViewSheet ? (
                  // The whole card opens the sheet; the options button sits above the link.
                  <Link
                    to={`/characters/${character.id}`}
                    className="inline-flex min-w-0 items-center gap-1 font-bold text-gold after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-lilac"
                  >
                    <span className="truncate">{character.nome}</span>
                    {isNpc(character) ? <NpcBadge /> : null}
                    <FiChevronRight size={16} className="shrink-0 text-gray-400" aria-hidden />
                  </Link>
                ) : (
                  <h4 className="flex min-w-0 items-center gap-1 font-bold text-gold">
                    <span className="truncate">{character.nome}</span>
                    {isNpc(character) ? <NpcBadge /> : null}
                  </h4>
                )}
                {canRemove ? (
                  <button
                    type="button"
                    onClick={() => setOpenOptions(optionsOpen ? null : character.id!)}
                    aria-expanded={optionsOpen}
                    aria-label={`Opções de ${character.nome}`}
                    className="relative z-10 -mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-[#110E1B] hover:text-soft-white"
                  >
                    <FiMoreVertical size={18} />
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-300">
                <div>
                  <span className="text-gray-400">Ano:</span> {character.anoEscolar}º
                </div>
                <div>
                  <span className="text-gray-400">Idade:</span> {character.idade}
                </div>
                {showsHealth(character) ? (
                  <>
                    <div>
                      <span className="text-gray-400">Estresse:</span> {character.fadiga.current}/
                      {resourceMaxima(character).estresse}
                    </div>
                    <div>
                      <span className="text-gray-400">Ferimentos:</span>{' '}
                      {character.ferimentos.current}/{resourceMaxima(character).ferimentos}
                    </div>
                  </>
                ) : null}
              </div>
              {optionsOpen ? (
                <div className="relative z-10 mt-3 border-t border-lilac/15 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenOptions(null);
                      void requestRemove(character);
                    }}
                    className="inter inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-red-400/40 px-4 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/10"
                  >
                    <FiUserMinus size={16} aria-hidden />
                    {isUserCharacter ? 'Tirar da campanha' : 'Remover da campanha'}
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
        {characters.length === 0 && (
          <p className="text-gray-400 text-center py-4">Nenhum personagem na campanha.</p>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/10">
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Nome</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ano</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Estresse</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ferimentos</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Idade</th>
              <th className="w-14 p-3">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((character) => {
              const isUserCharacter = character.userId === currentUserId;
              const canViewSheet = isUserCharacter || isOwner;

              return (
                <tr
                  key={character.id}
                  className="group border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/5"
                >
                  <td className="p-3 font-medium text-white">
                    {canViewSheet ? (
                      <Link
                        to={`/characters/${character.id}`}
                        className="inline-flex items-center gap-2 rounded hover:text-gold"
                      >
                        {character.nome}
                        {isNpc(character) ? <NpcBadge /> : null}
                        {/* The same "opens the sheet" chevron as the phone cards; the eye means "Todos veem". */}
                        <FiChevronRight
                          className="shrink-0 text-gray-400 transition-colors group-hover:text-gold"
                          size={16}
                          aria-hidden
                        />
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        {character.nome}
                        {isNpc(character) ? <NpcBadge /> : null}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-gray-300">{character.anoEscolar}º</td>
                  {showsHealth(character) ? (
                    <>
                      <td className="p-3 text-gray-300">{`${character.fadiga.current} / ${resourceMaxima(character).estresse}`}</td>
                      <td className="p-3 text-gray-300">{`${character.ferimentos.current} / ${resourceMaxima(character).ferimentos}`}</td>
                    </>
                  ) : (
                    <>
                      <td className="p-3 text-gray-400">
                        <span aria-hidden>—</span>
                        <span className="sr-only">Só o Mestre vê</span>
                      </td>
                      <td className="p-3 text-gray-400">
                        <span aria-hidden>—</span>
                        <span className="sr-only">Só o Mestre vê</span>
                      </td>
                    </>
                  )}
                  <td className="p-3 text-gray-300">{character.idade}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                      {(isOwner || isUserCharacter) && (
                        <button
                          type="button"
                          onClick={() => void requestRemove(character)}
                          className="-my-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                          title={
                            isOwner
                              ? `Remover ${character.nome} da campanha`
                              : 'Remover meu personagem da campanha'
                          }
                          aria-label={`Remover ${character.nome} da campanha`}
                        >
                          <FiUserMinus size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {dialog}
    </div>
  );
}
