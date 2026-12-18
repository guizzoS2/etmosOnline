import { useEffect, useState } from 'react';
import { chatService } from '../services/firestore';
import type { ChatMessage } from '../types';

/**
 * Live campaign chat. Private rolls are filtered for the user: the GM sees
 * them all, players see only their own and those sent to them.
 */
export function useCampaignChat(
  campaignId: string | undefined,
  userId: string | undefined,
  isGM: boolean
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  /** False until the chat has loaded once. */
  const [loaded, setLoaded] = useState(false);
  /** The live feed stopped (rules, network); new messages won't arrive until a reload. */
  const [feedError, setFeedError] = useState(false);

  useEffect(() => {
    if (!campaignId || !userId) return;
    setFeedError(false);
    return chatService.onChatMessages(
      campaignId,
      userId,
      isGM,
      (list) => {
        setMessages(list);
        setLoaded(true);
        setFeedError(false);
      },
      () => setFeedError(true)
    );
  }, [campaignId, userId, isGM]);

  /** Throws when the message did not go out, so the caller can keep the text. */
  const sendMessage = async (text: string, userName: string) => {
    if (!campaignId || !userId || !text.trim()) return;
    await chatService.sendMessage(campaignId, {
      userId,
      userName,
      message: text,
      type: 'message',
    });
  };

  return { messages, loaded, feedError, sendMessage };
}
