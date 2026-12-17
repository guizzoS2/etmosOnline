// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Character } from '../types';
import { makeCharacter } from '../test/fixtures';
import { changedFields, useAutoSave } from './useAutoSave';

const update = vi.hoisted(() => vi.fn());
vi.mock('../services/firestore', () => ({ characterService: { update } }));

beforeEach(() => {
  vi.useFakeTimers();
  update.mockReset().mockResolvedValue(undefined);
});
afterEach(() => vi.useRealTimers());

function renderSave(initial: Character, isOwner = true) {
  return renderHook(
    ({ character }) => useAutoSave({ characterId: 'char-1', character, isOwner }),
    { initialProps: { character: initial } }
  );
}

describe('changedFields', () => {
  it('lists only saved fields that differ', () => {
    const a = makeCharacter();
    const b = { ...a, nome: 'Outro', activeCards: [{ id: 'x', name: 'X', abbr: 'X', category: 'Função' }] };
    expect(changedFields(a, b)).toEqual({ nome: 'Outro' });
    expect(changedFields(a, { ...a })).toBeNull();
  });
});

describe('useAutoSave', () => {
  it('saves changed fields after the debounce and then reports "saved"', async () => {
    const start = makeCharacter();
    const { result, rerender } = renderSave(start);
    expect(result.current.status).toBe('idle');

    rerender({ character: { ...start, nome: 'Lia' } });
    expect(result.current.status).toBe('pending');
    expect(update).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTimeAsync(1500));
    expect(update).toHaveBeenCalledWith('char-1', { nome: 'Lia' });
    expect(result.current.status).toBe('saved');
    expect(result.current.lastSavedAt).toBeInstanceOf(Date);
  });

  it('stays "saved" when the live listener echoes the stored version', async () => {
    const start = makeCharacter();
    const { result, rerender } = renderSave(start);
    rerender({ character: { ...start, nome: 'Lia' } });
    await act(() => vi.advanceTimersByTimeAsync(1500));

    rerender({ character: { ...start, nome: 'Lia' } });
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(result.current.status).toBe('saved');
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('keeps a run of edits from waiting forever', async () => {
    const start = makeCharacter();
    const { rerender } = renderSave(start);
    for (let i = 1; i <= 8; i++) {
      rerender({ character: { ...start, idade: 15 + i } });
      await act(() => vi.advanceTimersByTimeAsync(1000));
    }
    expect(update).toHaveBeenCalled();
  });

  it('reports an error and saves again on retry', async () => {
    update.mockRejectedValueOnce(new Error('offline'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const start = makeCharacter();
    const { result, rerender } = renderSave(start);
    rerender({ character: { ...start, nome: 'Lia' } });
    await act(() => vi.advanceTimersByTimeAsync(1500));
    expect(result.current.status).toBe('error');
    expect(result.current.error).toMatch(/Não foi possível salvar/);

    await act(() => result.current.forceSave());
    expect(update).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe('saved');
  });

  it('never saves for someone who does not own the sheet', async () => {
    const start = makeCharacter();
    const { rerender } = renderSave(start, false);
    rerender({ character: { ...start, nome: 'Hack' } });
    await act(() => vi.advanceTimersByTimeAsync(10000));
    expect(update).not.toHaveBeenCalled();
  });
});
