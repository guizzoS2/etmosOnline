import { useEffect, useMemo, useState } from 'react';
import { campaignService, characterService, userService } from '../services/firestore';
import { creatureService } from '../services/firestore/creatureService';
import type { Campaign, Character, Creature } from '../types';
import type { CampaignFormValues } from '../components/campaign';

export type CampaignUser = { userId: string; userName: string; characterCount: number };

const fallbackName = (userId: string) => `Usuário ${userId.slice(-4)}`;

/**
 * Everything the GM's campaign management screen reads and changes. Data stays
 * live through Firestore listeners, so actions only write.
 */
export function useCampaignManage(campaignId: string | undefined, userId: string | undefined) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [campaignCharacters, setCampaignCharacters] = useState<Character[]>([]);
  const [gmCharacters, setGmCharacters] = useState<Character[]>([]);
  const [visibleCreatures, setVisibleCreatures] = useState<Creature[]>([]);
  const [campaignUsers, setCampaignUsers] = useState<CampaignUser[]>([]);

  useEffect(() => {
    if (!campaignId || !userId) return;

    const unsubscribeCampaign = campaignService.onCampaignChange(
      campaignId,
      (data) => {
        if (!data) {
          setError('Campanha não encontrada');
        } else if (data.gmId !== userId) {
          setError('Você não tem permissão para gerenciar esta campanha');
        } else {
          setError(null);
          setCampaign(data);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error loading campaign:', err);
        setError('Erro ao carregar campanha');
        setLoading(false);
      }
    );
    const unsubscribeCharacters = characterService.onCampaignCharactersChange(
      campaignId,
      setCampaignCharacters,
      // Refused exactly when the campaign is, which the listener above reports.
      () => setCampaignCharacters([])
    );
    const unsubscribeGmCharacters = characterService.onUserCharactersChange(
      userId,
      setGmCharacters
    );
    const unsubscribeCreatures = creatureService.onAllCreaturesChange(userId, setVisibleCreatures);

    return () => {
      unsubscribeCampaign();
      unsubscribeCharacters();
      unsubscribeGmCharacters();
      unsubscribeCreatures();
    };
  }, [campaignId, userId]);

  // Names of everyone with a character here, plus the GM.
  const gmId = campaign?.gmId;
  useEffect(() => {
    if (!gmId) return;
    const userIds = [...new Set([...campaignCharacters.map((c) => c.userId), gmId])];
    const countFor = (id: string) => campaignCharacters.filter((c) => c.userId === id).length;

    let cancelled = false;
    userService
      .getByIds(userIds)
      .then(
        (users) => users,
        (err) => {
          console.error('Error fetching user data:', err);
          return {} as Awaited<ReturnType<typeof userService.getByIds>>;
        }
      )
      .then((users) => {
        if (cancelled) return;
        setCampaignUsers(
          userIds.map((id) => ({
            userId: id,
            userName: users[id]?.displayName || fallbackName(id),
            characterCount: countFor(id),
          }))
        );
      });
    return () => {
      cancelled = true;
    };
  }, [campaignCharacters, gmId]);

  const npcIds = campaign?.npcIds;
  const creatureIds = campaign?.creatureIds;

  const npcs = useMemo(
    () => gmCharacters.filter((c) => npcIds?.includes(c.id!)),
    [gmCharacters, npcIds]
  );
  /** GM characters that are neither NPCs here nor playing in this campaign. */
  const availableForNpc = useMemo(
    () => gmCharacters.filter((c) => !npcIds?.includes(c.id!) && c.campaignId !== campaignId),
    [gmCharacters, npcIds, campaignId]
  );
  const campaignCreatures = useMemo(
    () => visibleCreatures.filter((c) => creatureIds?.includes(c.id!)),
    [visibleCreatures, creatureIds]
  );
  const myCreatures = useMemo(
    () => visibleCreatures.filter((c) => c.createdBy === userId),
    [visibleCreatures, userId]
  );
  const favoritedCreatures = useMemo(
    () => visibleCreatures.filter((c) => userId && c.favoritedBy?.includes(userId)),
    [visibleCreatures, userId]
  );

  const updateCampaign = (updates: Partial<Campaign>) => {
    if (!campaignId) return Promise.resolve();
    return campaignService.update(campaignId, updates);
  };

  const saveSettings = (values: CampaignFormValues) =>
    updateCampaign({
      name: values.name,
      description: values.description,
      status: values.status,
      imgUrl: values.imgUrl,
      isPublic: values.isPublic,
      maxPlayers: values.maxPlayers,
      requirements: values.requirements,
      currentPlayersCount: campaign?.playerIds?.length ?? 0,
    });

  const addNpc = async (characterId: string) => {
    const current = campaign?.npcIds || [];
    if (current.includes(characterId)) return;
    await updateCampaign({ npcIds: [...current, characterId] });
  };

  /** Creates a blank character, makes it an NPC here and returns its id. */
  const createNpc = async (name: string): Promise<string> => {
    if (!userId) throw new Error('not_signed_in');
    const newNpcId = await characterService.createDefault(userId, name);
    await updateCampaign({ npcIds: [...(campaign?.npcIds || []), newNpcId] });
    return newNpcId;
  };

  const removeNpc = (characterId: string) =>
    updateCampaign({ npcIds: (campaign?.npcIds || []).filter((id) => id !== characterId) });

  const removeCharacter = (characterId: string) =>
    characterService.update(characterId, { campaignId: null });

  /** Removes a player and takes their characters out of the campaign. */
  const removeUser = async (playerId: string) => {
    if (!campaign) return;
    const playerIds = campaign.playerIds.filter((id) => id !== playerId);
    await updateCampaign({ playerIds, currentPlayersCount: playerIds.length });
    for (const character of campaignCharacters.filter((c) => c.userId === playerId)) {
      await characterService.update(character.id!, { campaignId: null });
    }
  };

  const deleteCampaign = async () => {
    if (campaignId) await campaignService.delete(campaignId);
  };

  /** Returns false when the creature was already in the campaign. */
  const addCreature = async (creatureId: string): Promise<boolean> => {
    const current = campaign?.creatureIds || [];
    if (current.includes(creatureId)) return false;
    await updateCampaign({ creatureIds: [...current, creatureId] });
    return true;
  };

  const removeCreature = (creatureId: string) =>
    updateCampaign({
      creatureIds: (campaign?.creatureIds || []).filter((id) => id !== creatureId),
    });

  return {
    campaign,
    loading,
    error,
    campaignCharacters,
    campaignUsers,
    npcs,
    availableForNpc,
    campaignCreatures,
    myCreatures,
    favoritedCreatures,
    saveSettings,
    addNpc,
    createNpc,
    removeNpc,
    removeCharacter,
    removeUser,
    deleteCampaign,
    addCreature,
    removeCreature,
  };
}
