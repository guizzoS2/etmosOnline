// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Character } from '../types';
import { makeCampaign, makeCharacter } from '../test/fixtures';
import { useCharacterSheet } from './useCharacterSheet';

const services = vi.hoisted(() => ({
  onCharacterChange: vi.fn(),
  getCampaignById: vi.fn(),
}));

vi.mock('../services/firestore', () => ({
  characterService: { onCharacterChange: services.onCharacterChange },
  campaignService: { getById: services.getCampaignById },
}));

/** Feeds `character` to the hook through the mocked live listener. */
function serve(character: Character | null) {
  services.onCharacterChange.mockImplementation(
    (_id: string, cb: (c: Character | null) => void) => {
      cb(character);
      return () => {};
    }
  );
}

async function renderSheet(character: Character | null, campaignId: string | null = null) {
  serve(character);
  const hook = renderHook(() => useCharacterSheet('char-1', campaignId));
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  return hook;
}

beforeEach(() => {
  services.getCampaignById.mockResolvedValue(makeCampaign());
});

describe('loading', () => {
  it('does not subscribe for a new character', () => {
    const { result } = renderHook(() => useCharacterSheet('new', null));
    expect(result.current.isNewCharacter).toBe(true);
    expect(result.current.loading).toBe(false);
    expect(services.onCharacterChange).not.toHaveBeenCalled();
  });

  it('reports a missing character', async () => {
    const { result } = await renderSheet(null);
    expect(result.current.error).toBe('Personagem não encontrado.');
  });

  it('loads the campaign the character plays in', async () => {
    const { result } = await renderSheet(makeCharacter({ campaignId: 'camp-9' }));
    await waitFor(() => expect(result.current.campaignInfo).not.toBeNull());
    expect(services.getCampaignById).toHaveBeenCalledWith('camp-9');
  });

  it('applies derived maxima and level complements on load', async () => {
    const { result } = await renderSheet(
      makeCharacter({
        atributos: { alma: 3, corpo: 4, mente: 0 },
        ferimentos: { current: 0, max: 0, modifier: 0 },
        fadiga: { current: 0, max: 0, modifier: 0 },
      })
    );
    const c = result.current.character!;
    expect(c.ferimentos.max).toBe(6);
    expect(c.fadiga.max).toBe(7);
    expect(c.selectedCards).toContain('maior');
  });
});

describe('edits', () => {
  it('raising Corpo raises the wound maximum', async () => {
    const { result } = await renderSheet(makeCharacter());
    act(() => result.current.setAttribute('corpo', 6));
    expect(result.current.character!.ferimentos.max).toBe(7);
  });

  it('raising the level unlocks complements', async () => {
    const { result } = await renderSheet(makeCharacter());
    expect(result.current.character!.selectedCards).not.toContain('adicao');
    act(() => result.current.setInfo('nivel', 2));
    expect(result.current.character!.selectedCards).toContain('adicao');
  });

  it('wounds stop 4 past the maximum; stress has no cap', async () => {
    const { result } = await renderSheet(
      makeCharacter({ ferimentos: { current: 8, max: 5, modifier: 0 } })
    );
    act(() => result.current.incrementResource('ferimentos'));
    expect(result.current.character!.ferimentos.current).toBe(9);
    act(() => result.current.incrementResource('ferimentos'));
    expect(result.current.character!.ferimentos.current).toBe(9);

    for (let i = 0; i < 20; i++) act(() => result.current.incrementResource('estresse'));
    expect(result.current.character!.fadiga.current).toBe(20);
  });

  it('resources never go below zero', async () => {
    const { result } = await renderSheet(makeCharacter());
    act(() => result.current.decrementResource('estresse'));
    expect(result.current.character!.fadiga.current).toBe(0);
  });

  it('threshold modifier updates max and modifier together', async () => {
    const { result } = await renderSheet(makeCharacter());
    act(() => result.current.setThresholdModifier('estresse', 3));
    expect(result.current.character!.fadiga).toMatchObject({ max: 9, modifier: 3 });
  });

  it('growth marks fill the first boxes', async () => {
    const { result } = await renderSheet(makeCharacter());
    act(() => result.current.setGrowth('mental', 2));
    expect(result.current.character!.marcosCrescimento.mental).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
  });

  it('toggleCard adds then removes a card', async () => {
    const { result } = await renderSheet(makeCharacter());
    act(() => result.current.toggleCard('alterar'));
    expect(result.current.character!.selectedCards).toContain('alterar');
    act(() => result.current.toggleCard('alterar'));
    expect(result.current.character!.selectedCards).not.toContain('alterar');
  });
});
