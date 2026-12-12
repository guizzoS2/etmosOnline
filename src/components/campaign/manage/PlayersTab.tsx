import { useNavigate } from 'react-router-dom';
import { FiPlus, FiTrash2, FiUser, FiUserMinus } from 'react-icons/fi';
import type { Character } from '../../../types';
import type { CampaignUser } from '../../../hooks/useCampaignManage';
import {
  campaignPanelClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignTitleClass,
} from '../campaignClasses';
import CharacterSummaryCard from './CharacterSummaryCard';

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
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-4`}>Jogadores na Campanha</h2>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {characters.map((character) => (
            <CharacterSummaryCard
              key={character.id}
              character={character}
              onOpen={() => navigate(`/characters/${character.id}`)}
              onRemove={() => {
                if (confirm(`Remover ${character.nome} da campanha?`)) {
                  onRemoveCharacter(character.id!);
                }
              }}
              removeTitle="Remover personagem"
              removeIcon={<FiUserMinus size={14} />}
            />
          ))}
          {characters.length === 0 && (
            <p className="inter col-span-full text-gray-400">Nenhum jogador nesta campanha.</p>
          )}
        </div>
      </section>

      <section className={campaignPanelClass}>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onAddExistingNpc} className={campaignSecondaryBtnClass}>
            <FiPlus /> Adicionar Existente
          </button>
          <button type="button" onClick={onCreateNpc} className={campaignPrimaryBtnClass}>
            <FiPlus /> Criar Novo NPC
          </button>
        </div>
        <h2 className={`${campaignTitleClass} mb-4`}>Gerenciar NPCs</h2>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {npcs.map((npc) => (
            <CharacterSummaryCard
              key={npc.id}
              character={npc}
              onOpen={() => navigate(`/characters/${npc.id}?campaignId=${campaignId}`)}
              onRemove={() => onRemoveNpc(npc.id!)}
              removeTitle="Remover NPC"
              removeIcon={<FiTrash2 size={14} />}
            />
          ))}
          {npcs.length === 0 && (
            <p className="inter col-span-full text-gray-400">Nenhum NPC adicionado.</p>
          )}
        </div>
      </section>

      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-4`}>Gerenciar Usuários</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {users.map((u) => (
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
                        GM
                      </span>
                    )}
                  </p>
                  <p className="inter text-xs text-gray-400">{u.characterCount} personagem(s)</p>
                </div>
              </div>
              {u.userId !== gmId && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Remover este usuário e todos os seus personagens?')) {
                      onRemoveUser(u.userId);
                    }
                  }}
                  className="rounded-full p-2 text-red-500 transition hover:bg-red-500/10 hover:text-red-400"
                  title="Remover usuário"
                >
                  <FiUserMinus size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
