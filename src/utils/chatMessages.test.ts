import { describe, expect, it } from 'vitest';
import type { Timestamp } from 'firebase/firestore';
import type { ChatMessage } from '../types';
import { mergeChatMessages } from './chatMessages';

const NOW = 1_000_000_000_000;
const at = (ms: number) => ({ toMillis: () => ms }) as Timestamp;
const msg = (id: string, ms: number): ChatMessage => ({
  id,
  campaignId: 'c1',
  userId: 'u',
  userName: 'U',
  message: id,
  type: 'message',
  timestamp: at(ms),
});

describe('mergeChatMessages', () => {
  it('joins the listeners without duplicates, oldest first', () => {
    const own = [msg('b', NOW - 2000), msg('a', NOW - 3000)];
    const pub = [msg('a', NOW - 3000), msg('c', NOW - 1000)];
    expect(mergeChatMessages([pub, own], NOW).map((m) => m.id)).toEqual(['a', 'b', 'c']);
  });

  it('drops messages older than a day', () => {
    const old = msg('old', NOW - 25 * 60 * 60 * 1000);
    expect(mergeChatMessages([[old, msg('new', NOW)]], NOW).map((m) => m.id)).toEqual(['new']);
  });

  it('skips messages still waiting for a server timestamp', () => {
    const pending = { ...msg('p', NOW), timestamp: undefined } as unknown as ChatMessage;
    expect(mergeChatMessages([[pending]], NOW)).toEqual([]);
  });
});
