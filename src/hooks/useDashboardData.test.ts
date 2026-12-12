// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCampaign, makeCharacter } from '../test/fixtures';
import { useDashboardData } from './useDashboardData';

const services = vi.hoisted(() => ({
  getForUser: vi.fn(),
  getById: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
  getByUserId: vi.fn(),
  createDefault: vi.fn(),
  getUserLimits: vi.fn(),
}));

vi.mock('../services/firestore', () => ({
  campaignService: {
    getForUser: services.getForUser,
    getById: services.getById,
    update: services.update,
    create: services.create,
  },
  characterService: {
    getByUserId: services.getByUserId,
    createDefault: services.createDefault,
    delete: vi.fn(),
  },
  userLimitsService: { getUserLimits: services.getUserLimits },
}));

beforeEach(() => {
  services.getForUser.mockResolvedValue([]);
  services.getByUserId.mockResolvedValue([]);
  services.getUserLimits.mockResolvedValue({ characterLimit: 2, campaignLimit: 1 });
  services.update.mockResolvedValue(undefined);
  services.createDefault.mockResolvedValue('new-char');
  services.create.mockResolvedValue('new-camp');
});

async function renderDashboard() {
  const hook = renderHook(() => useDashboardData('me'));
  await waitFor(() => {
    expect(hook.result.current.loadingCharacters).toBe(false);
    expect(hook.result.current.loadingCampaigns).toBe(false);
    expect(hook.result.current.limits.characterLimit).toBe(2);
  });
  return hook.result;
}

describe('limits', () => {
  it('creates a character while under the limit', async () => {
    const result = await renderDashboard();
    await expect(result.current.createCharacter('Novo')).resolves.toBe('new-char');
  });

  it('refuses a character at the limit', async () => {
    services.getByUserId.mockResolvedValue([makeCharacter(), makeCharacter({ id: 'c2' })]);
    const result = await renderDashboard();
    await expect(result.current.createCharacter('Novo')).rejects.toThrow('character_limit');
    expect(services.createDefault).not.toHaveBeenCalled();
  });

  it('counts only campaigns the user runs against the campaign limit', async () => {
    services.getForUser.mockResolvedValue([makeCampaign({ id: 'played', gmId: 'other' })]);
    const result = await renderDashboard();
    await expect(
      result.current.createCampaign({ name: 'Mesa', description: '' })
    ).resolves.toBe('new-camp');
    expect(services.create).toHaveBeenCalledWith(
      expect.objectContaining({ gmId: 'me', playerIds: [], isPublic: false, maxPlayers: 4 })
    );
  });

  it('refuses a campaign at the limit', async () => {
    services.getForUser.mockResolvedValue([makeCampaign({ gmId: 'me' })]);
    const result = await renderDashboard();
    await expect(
      result.current.createCampaign({ name: 'Mesa', description: '' })
    ).rejects.toThrow('campaign_limit');
  });
});

describe('joinCampaign', () => {
  it('rejects a link without a campaign id', async () => {
    const result = await renderDashboard();
    await expect(result.current.joinCampaign('https://etmos.app/foo')).resolves.toEqual({
      ok: false,
      reason: 'invalid_link',
    });
  });

  it('reports a campaign that does not exist', async () => {
    services.getById.mockResolvedValue(null);
    const result = await renderDashboard();
    await expect(result.current.joinCampaign('/campaigns/x')).resolves.toEqual({
      ok: false,
      reason: 'not_found',
    });
  });

  it('does not join twice or join your own campaign', async () => {
    const result = await renderDashboard();
    services.getById.mockResolvedValue(makeCampaign({ playerIds: ['me'] }));
    await expect(result.current.joinCampaign('/campaigns/c1')).resolves.toMatchObject({
      reason: 'already_member',
    });
    services.getById.mockResolvedValue(makeCampaign({ gmId: 'me' }));
    await expect(result.current.joinCampaign('/campaigns/c1')).resolves.toMatchObject({
      reason: 'already_member',
    });
    expect(services.update).not.toHaveBeenCalled();
  });

  it('adds the user to the players and reads the id from a full link', async () => {
    services.getById.mockResolvedValue(makeCampaign({ playerIds: ['p1'] }));
    const result = await renderDashboard();
    await expect(
      result.current.joinCampaign('https://etmos.app/campaigns/abc123?ref=x')
    ).resolves.toEqual({ ok: true, campaignId: 'abc123' });
    expect(services.update).toHaveBeenCalledWith('abc123', { playerIds: ['p1', 'me'] });
  });
});
