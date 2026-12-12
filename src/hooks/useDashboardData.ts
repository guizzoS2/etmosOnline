import { useCallback, useEffect, useState } from 'react';
import { campaignService, characterService, userLimitsService } from '../services/firestore';
import type { Campaign, Character } from '../types';

export type NewCampaignInput = {
  name: string;
  description: string;
  imgUrl?: string;
  isPublic?: boolean;
  maxPlayers?: number;
  requirements?: string;
};

export type JoinCampaignResult =
  | { ok: true; campaignId: string }
  | { ok: false; reason: 'invalid_link' | 'not_found' | 'already_member' };

const DEFAULT_LIMITS = { characterLimit: 5, campaignLimit: 3 };

/**
 * Data and actions behind the dashboard: the user's campaigns, characters and
 * limits. The page only handles modals and navigation.
 */
export function useDashboardData(userId: string | undefined) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  const [limits, setLimits] = useState(DEFAULT_LIMITS);

  const ownedCampaignCount = campaigns.filter((c) => c.gmId === userId).length;

  const refreshCampaigns = useCallback(async () => {
    if (!userId) return;
    setCampaigns(await campaignService.getForUser(userId));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    setLoadingCampaigns(true);
    campaignService
      .getForUser(userId)
      .then(setCampaigns)
      .finally(() => setLoadingCampaigns(false));

    setLoadingCharacters(true);
    characterService
      .getByUserId(userId)
      .then(setCharacters)
      .finally(() => setLoadingCharacters(false));

    userLimitsService.getUserLimits(userId).then(setLimits);
  }, [userId]);

  /** Creates a character and returns its id. Throws 'character_limit' when full. */
  const createCharacter = async (name: string): Promise<string> => {
    if (!userId) throw new Error('not_signed_in');
    if (characters.length >= limits.characterLimit) {
      throw new Error('character_limit');
    }
    return characterService.createDefault(userId, name);
  };

  /** Creates a campaign run by the user and returns its id. Throws 'campaign_limit' when full. */
  const createCampaign = async (input: NewCampaignInput): Promise<string> => {
    if (!userId) throw new Error('not_signed_in');
    if (ownedCampaignCount >= limits.campaignLimit) {
      throw new Error('campaign_limit');
    }

    const newCampaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'> = {
      name: input.name,
      description: input.description,
      gmId: userId,
      playerIds: [],
      status: 'planning',
      magicCardBoards: { [userId]: [] },
      isPublic: input.isPublic ?? false,
      maxPlayers: input.maxPlayers ?? 4,
      currentPlayersCount: 0,
      requirements: input.requirements ?? '',
      ...(input.imgUrl ? { imgUrl: input.imgUrl } : {}),
    };
    return campaignService.create(newCampaign);
  };

  /** Joins the campaign an invite link points to. */
  const joinCampaign = async (joinLink: string): Promise<JoinCampaignResult> => {
    if (!userId) throw new Error('not_signed_in');

    const match = joinLink.match(/\/campaigns\/([^/?#]+)/);
    if (!match) return { ok: false, reason: 'invalid_link' };

    const campaignId = match[1];
    const campaign = await campaignService.getById(campaignId);
    if (!campaign) return { ok: false, reason: 'not_found' };

    if (campaign.playerIds.includes(userId) || campaign.gmId === userId) {
      return { ok: false, reason: 'already_member' };
    }

    await campaignService.update(campaignId, {
      playerIds: [...campaign.playerIds, userId],
    });
    await refreshCampaigns();
    return { ok: true, campaignId };
  };

  const deleteCharacter = async (characterId: string): Promise<void> => {
    await characterService.delete(characterId);
    setCharacters((prev) => prev.filter((c) => c.id !== characterId));
  };

  return {
    characters,
    loadingCharacters,
    campaigns,
    loadingCampaigns,
    limits,
    ownedCampaignCount,
    createCharacter,
    createCampaign,
    joinCampaign,
    deleteCharacter,
  };
}
