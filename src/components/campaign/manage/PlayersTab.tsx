import { FiPlus, FiUser, FiUserMinus, FiUserX } from 'react-icons/fi';
import type { Character } from '../../../types';
import type { CampaignUser } from '../../../hooks/useCampaignManage';
import {
  campaignPanelClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTitleClass,
} from '../campaignClasses';
import CharacterSummaryCard from './CharacterSummaryCard';
import { useConfirm } from '../../../hooks/useConfirm';

type PlayersTabProps = {
  campaignId: string;
  gmId: string;
  characters: Character[];
  npcs: Character[];
  users: CampaignUser[];
  onRemoveCharacter: (characterId: string) => void;
  onRemoveNpc: (characterId: string) => void;
  onRemoveUser: (userId: string) => void;
  onAddExistingNpc: () => void;
  onCreateNpc: () => void;
};

/** Player characters, NPCs and the people in the campaign. */
export default function PlayersTab({
  campaignId,
  gmId,
  characters,
  npcs,
  users,
  onRemoveCharacter,
  onRemoveNpc,
  onRemoveUser,
  onAddExistingNpc,
  onCreateNpc,
}: PlayersTabProps) {

  const { confirm, dialog } = useConfirm();

  return (
    <div className="space-y-6">
      {dialog}
      <section className={campaignPanelClass}>
        <h2 className={campaignTitleClass}>Personagens dos jogadores</h2>
        <p className="inter mb-4 mt-1 text-sm text-gray-400">
          Tirar um personagem não tira a pessoa: ela continua na mesa e pode trazer outro.
        </p>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {characters.map((character) => (
            <CharacterSummaryCard
              key={character.id}
              character={character}
              to={`/characters/${character.id}`}
              onRemove={async () => {
                const ok = await confirm({
                  title: `Remover ${character.nome} da campanha?`,
                  description:
                    'O personagem sai desta mesa. A ficha continua na conta do jogador e pode voltar depois.',
                  confirmLabel: 'Remover da campanha',
                });
                if (ok) onRemoveCharacter(character.id!);
              }}
              removeTitle="Remover personagem"
              removeIcon={<FiUserMinus size={16} />}
            />
          ))}
          {characters.length === 0 && (
            <p className="inter col-span-full text-gray-400">Nenhum jogador nesta campanha.</p>
          )}
        </div>
      </section>

      <section className={campaignPanelClass}>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className={campaignTitleClass}>NPCs</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onAddExistingNpc} className={campaignSecondaryBtnClass}>
              <FiPlus aria-hidden /> Usar um personagem seu
            </button>
            <button type="button" onClick={onCreateNpc} className={campaignPrimaryBtnClass}>
              <FiPlus aria-hidden /> Criar NPC
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {npcs.map((npc) => (
            <CharacterSummaryCard
              key={npc.id}
              character={npc}
              to={`/characters/${npc.id}?campaignId=${campaignId}`}
              onRemove={async () => {
                const ok = await confirm({
                  title: `Remover ${npc.nome} dos NPCs?`,
                  description: 'O NPC sai desta campanha. A ficha dele continua salva na sua conta.',
                  confirmLabel: 'Remover NPC',
                });
                if (ok) onRemoveNpc(npc.id!);
              }}
              removeTitle="Remover NPC"
              removeIcon={<FiUserMinus size={16} />}
            />
          ))}
          {npcs.length === 0 && (
            <p className="inter col-span-full text-gray-400">Nenhum NPC adicionado.</p>
          )}
        </div>
      </section>

      <section className={campaignPanelClass}>
        <h2 className={campaignTitleClass}>Pessoas na mesa</h2>
        <p className="inter mb-4 mt-1 text-sm text-gray-400">
          Remover uma pessoa tira ela e todos os personagens dela da campanha. As fichas não são apagadas.
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* The Mestre is not someone to manage here. */}
          {users.filter((u) => u.userId !== gmId).length === 0 ? (
            <p className="inter col-span-full text-gray-400">Ainda não há jogadores.</p>
          ) : null}
          {users.filter((u) => u.userId !== gmId).map((u) => (
            <div
              key={u.userId}
              className="flex items-center justify-between rounded-lg border border-lilac/15 bg-[#1A1625] p-3"
            >
              <div className="flex items-center gap-3">
                <FiUser className="text-gold" />
                <div>
                  <p className="inter font-semibold">
                    {u.userName}{' '}
                    {u.userId === gmId && (
                      <span className="inter ml-1 rounded-full border border-gold/40 bg-[#0D0B14] px-1.5 py-0.5 text-xs text-gold">
                        Mestre
                      </span>
                    )}
                  </p>
                  <p className="inter text-xs text-gray-400">{u.characterCount === 1 ? '1 personagem' : `${u.characterCount} personagens`}</p>
                </div>
              </div>
              {u.userId !== gmId && (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({
                      title: `Remover ${u.userName} da campanha?`,
                      description: `${u.userName} deixa de ver esta mesa e ${
                        u.characterCount === 1 ? 'o personagem dele sai' : `os ${u.characterCount} personagens dele saem`
                      } da campanha. As fichas não são apagadas.`,
                      confirmLabel: 'Remover jogador',
                    });
                    if (ok) onRemoveUser(u.userId);
                  }}
                  aria-label={`Remover ${u.userName} da campanha`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                  title="Remover jogador"
                >
                  {/* Not FiUserMinus: that one takes a character out, this one the person. */}
                  <FiUserX size={18} aria-hidden />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
