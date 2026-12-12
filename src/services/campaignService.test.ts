import { expect, it, vi } from 'vitest';
import { makeCampaign } from '../test/fixtures';

vi.mock('../config/firebase', () => ({ auth: { currentUser: null }, db: {} }));
// Some services build collection references when they load.
vi.mock('firebase/firestore', async (importOriginal) => ({
  ...(await importOriginal<typeof import('firebase/firestore')>()),
  collection: vi.fn(() => ({})),
}));

const { campaignService } = await import('./firestore');

it('getForUser merges run and played campaigns without duplicates', async () => {
  vi.spyOn(campaignService, 'getByGmId').mockResolvedValue([
    makeCampaign({ id: 'a' }),
    makeCampaign({ id: 'b' }),
  ]);
  vi.spyOn(campaignService, 'getByPlayerId').mockResolvedValue([
    makeCampaign({ id: 'b' }),
    makeCampaign({ id: 'c' }),
  ]);
  const campaigns = await campaignService.getForUser('me');
  expect(campaigns.map((c) => c.id)).toEqual(['a', 'b', 'c']);
});
