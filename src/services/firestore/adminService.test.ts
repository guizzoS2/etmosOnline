import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = { id: string } & Record<string, unknown>;

const store = vi.hoisted(() => ({ tables: {} as Record<string, Row[]> }));

vi.mock('../../config/firebase', () => ({ auth: { currentUser: null }, db: {} }));

// Just enough of Firestore for full-collection reads: collection() names the
// table and getDocs() returns its rows as a snapshot.
vi.mock('firebase/firestore', () => ({
  collection: (_db: unknown, name: string) => name,
  getDocs: async (name: string) => {
    const docs = (store.tables[name] ?? []).map(({ id, ...data }) => ({
      id,
      data: () => data,
    }));
    return { docs, size: docs.length };
  },
}));

const { getUserStats } = await import('./adminService');

const defaults = { defaultCharacterLimit: 5, defaultCampaignLimit: 3 };
const at = (iso: string) => ({ toDate: () => new Date(iso) });

beforeEach(() => {
  store.tables = {
    users: [
      { id: 'alice', email: 'a@x', displayName: 'Alice' },
      { id: 'boss', email: 'admin@etmos.com', displayName: 'Boss', isActive: true },
      { id: 'gone', email: 'g@x', isActive: false },
    ],
    admins: [{ id: 'boss' }],
    characters: [
      { id: 'c1', userId: 'alice', nome: 'Velho', createdAt: at('2026-01-01') },
      { id: 'c2', userId: 'alice', nome: 'Novo', createdAt: at('2026-06-01') },
      { id: 'c3', userId: 'gone', nome: 'X' },
      { id: 'orphan', nome: 'Sem dono' },
    ],
    campaigns: [{ id: 'm1', gmId: 'boss', name: 'Mesa', createdAt: at('2026-03-01') }],
    userLimits: [{ id: 'alice', characterLimit: 10, campaignLimit: 1 }],
  };
});

describe('getUserStats', () => {
  it('lists every user, admins included and tagged by the admins collection', async () => {
    const stats = await getUserStats(defaults);
    expect(stats.map((s) => [s.id, s.role])).toEqual([
      ['alice', 'user'],
      ['boss', 'admin'],
      ['gone', 'user'],
    ]);
  });

  it('counts content per owner and keeps the newest name', async () => {
    const [alice, boss] = await getUserStats(defaults);
    expect(alice).toMatchObject({
      characterCount: 2,
      lastCharacterName: 'Novo',
      campaignCount: 0,
      lastCampaignName: null,
    });
    expect(alice.lastCharacterAt).toEqual(new Date('2026-06-01'));
    expect(boss).toMatchObject({ campaignCount: 1, lastCampaignName: 'Mesa' });
  });

  it('uses per-user limits, falling back to the system defaults', async () => {
    const [alice, boss] = await getUserStats(defaults);
    expect(alice).toMatchObject({ characterLimit: 10, campaignLimit: 1 });
    expect(boss).toMatchObject({ characterLimit: 5, campaignLimit: 3 });
  });

  it('treats a missing isActive as active and fills display defaults', async () => {
    const stats = await getUserStats(defaults);
    expect(stats.map((s) => s.isActive)).toEqual([true, true, false]);
    expect(stats[2].displayName).toBe('Usuário');
  });
});
