import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiChevronRight, FiEye, FiMoreVertical, FiPlus, FiUserMinus } from 'react-icons/fi';
import type { Character } from '../../types';
import { useConfirm } from '../../hooks/useConfirm';

type ParticipantListProps = {
  characters: Character[];
  isOwner: boolean;
  currentUserId: string | undefined;
  onAddCharacter: () => void;
  onRemoveCharacter: (characterId: string) => void;
};

/** Characters in the campaign, as cards on mobile and a table on desktop. */
export default function ParticipantList({
  characters,
  isOwner,
  currentUserId,
  onAddCharacter,
  onRemoveCharacter,
}: ParticipantListProps) {
  const navigate = useNavigate();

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
          onClick={onAddCharacter}
          className="inter flex min-h-11 items-center justify-center gap-2 rounded-lg bg-lilac px-3 py-1.5 text-sm font-semibold text-deep-purple transition-colors hover:bg-gold sm:justify-start"
        >
          <FiPlus size={16} />
          <span className="sm:inline">Novo Personagem</span>
        </button>
      </div>

      {/* Mobile Card View */}
      <div className="block lg:hidden space-y-3">
        {characters.map((character) => {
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
                    <FiChevronRight size={16} className="shrink-0 text-gray-400" aria-hidden />
                  </Link>
                ) : (
                  <h4 className="truncate font-bold text-gold">{character.nome}</h4>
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
                <div>
                  <span className="text-gray-400">Ferim:</span> {character.ferimentos.current}/
                  {character.ferimentos.max}
                </div>
                <div>
                  <span className="text-gray-400">Fadiga:</span> {character.fadiga.current}/
                  {character.fadiga.max}
                </div>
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
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ferim.</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Fadiga</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Idade</th>
              <th className="p-3 text-sm font-semibold uppercase text-gray-400">Ações</th>
            </tr>
          </thead>
          <tbody>
            {characters.map((character) => {
              const isUserCharacter = character.userId === currentUserId;
              const canViewSheet = isUserCharacter || isOwner;

              const handleRowClick = () => {
                if (canViewSheet) {
                  navigate(`/characters/${character.id}`);
                }
              };

              const handleRemoveClick = (e: React.MouseEvent) => {
                e.stopPropagation(); // Prevent row click when clicking remove button
                void requestRemove(character);
              };

              return (
                <tr
                  key={character.id}
                  onClick={handleRowClick}
                  className={`border-b border-white/5 last:border-b-0 group transition-colors ${
                    canViewSheet ? 'cursor-pointer hover:bg-white/10' : 'hover:bg-white/5'
                  }`}
                >
                  <td className="p-3 font-medium text-white">
                    {character.nome}
                    {canViewSheet && (
                      <FiEye
                        className="inline-block ml-2 text-gray-400 group-hover:text-gold transition-colors"
                        size={14}
                      />
                    )}
                  </td>
                  <td className="p-3 text-gray-300">{character.anoEscolar}º</td>
                  <td className="p-3 text-gray-300">{`${character.ferimentos.current} / ${character.ferimentos.max}`}</td>
                  <td className="p-3 text-gray-300">{`${character.fadiga.current} / ${character.fadiga.max}`}</td>
                  <td className="p-3 text-gray-300">{character.idade}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      {(isOwner || isUserCharacter) && (
                        <button
                          onClick={handleRemoveClick}
                          className="text-red-400 hover:text-red-300 transition-colors p-1 rounded-full hover:bg-red-500/10"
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
