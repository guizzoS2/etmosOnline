// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useRollChoice } from './useRollChoice';
import { useRollVisibility } from './useRollVisibility';

beforeEach(() => window.localStorage.clear());

describe('useRollChoice', () => {
  it('starts on Corpo with no source, then remembers the last choice per campaign', () => {
    const { result, unmount } = renderHook(() => useRollChoice('torre', 'ana'));
    expect(result.current[0]).toEqual({ sourceId: null, attribute: 'corpo' });
    act(() => result.current[1]({ sourceId: 'char:lia', attribute: 'mente' }));
    unmount();

    const again = renderHook(() => useRollChoice('torre', 'ana'));
    expect(again.result.current[0]).toEqual({ sourceId: 'char:lia', attribute: 'mente' });
    const other = renderHook(() => useRollChoice('outra', 'ana'));
    expect(other.result.current[0].attribute).toBe('corpo');
  });

  it('keeps two composers on the page in step', () => {
    const a = renderHook(() => useRollChoice('torre', 'ana'));
    const b = renderHook(() => useRollChoice('torre', 'ana'));
    act(() => a.result.current[1]({ sourceId: 'free', attribute: 'alma' }));
    expect(b.result.current[0]).toEqual({ sourceId: 'free', attribute: 'alma' });
  });

  it('ignores a corrupt saved value', () => {
    window.localStorage.setItem('etmos.rollChoice.torre.ana', '{"attribute":"sorte"}');
    const { result } = renderHook(() => useRollChoice('torre', 'ana'));
    expect(result.current[0]).toEqual({ sourceId: null, attribute: 'corpo' });
  });
});

describe('useRollVisibility', () => {
  it('defaults to secret for the GM and open for players', () => {
    expect(renderHook(() => useRollVisibility('torre', 'gm', true)).result.current[0]).toBe(
      'private'
    );
    expect(renderHook(() => useRollVisibility('torre', 'ana', false)).result.current[0]).toBe(
      'public'
    );
  });
});
