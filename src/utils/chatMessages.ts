import type { ChatMessage } from '../types';

/** Keeps the last 24 hours, drops duplicates across listeners, oldest first. */
export function mergeChatMessages(lists: ChatMessage[][], now = Date.now()): ChatMessage[] {
  const cutoff = now - 24 * 60 * 60 * 1000;
  const byId = new Map<string, ChatMessage>();
  for (const list of lists) {
    for (const msg of list) {
      if (!msg.id || !msg.timestamp || msg.timestamp.toMillis() < cutoff) continue;
      byId.set(msg.id, msg);
    }
  }
  return [...byId.values()].sort((a, b) => a.timestamp.toMillis() - b.timestamp.toMillis());
}
