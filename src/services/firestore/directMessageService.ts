import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  limit,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { DirectChat, DirectMessage, DirectMessageType } from '../../types';

const CHATS = 'chats';

export function chatIdForParticipants(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

export const directMessageService = {
  async getOrCreateChat(uidA: string, uidB: string): Promise<string> {
    if (uidA === uidB) {
      throw new Error('Não é possível abrir chat consigo mesmo.');
    }
    const chatId = chatIdForParticipants(uidA, uidB);
    const chatRef = doc(db, CHATS, chatId);
    const snap = await getDoc(chatRef);
    if (!snap.exists()) {
      const now = Timestamp.now();
      await setDoc(chatRef, {
        participants: [uidA, uidB].sort(),
        lastMessage: '',
        createdAt: now,
        updatedAt: now,
      } satisfies Omit<DirectChat, 'id'>);
    }
    return chatId;
  },

  async sendMessage(input: {
    chatId: string;
    senderId: string;
    text: string;
    type?: DirectMessageType;
    refId?: string;
    previewLabel?: string;
  }): Promise<string> {
    const now = Timestamp.now();
    const type = input.type || 'text';
    const payload: Omit<DirectMessage, 'id'> = {
      senderId: input.senderId,
      text: input.text.trim(),
      type,
      createdAt: now,
      ...(input.refId ? { refId: input.refId } : {}),
      ...(input.previewLabel ? { previewLabel: input.previewLabel } : {}),
    };

    const msgRef = await addDoc(collection(db, CHATS, input.chatId, 'messages'), payload);
    await updateDoc(doc(db, CHATS, input.chatId), {
      lastMessage: payload.text.slice(0, 120),
      updatedAt: now,
    });
    return msgRef.id;
  },

  /**
   * Real-time messages — always limited (newest 50).
   */
  onMessages(chatId: string, callback: (messages: DirectMessage[]) => void) {
    const q = query(
      collection(db, CHATS, chatId, 'messages'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snap) => {
      const messages = snap.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as DirectMessage
      );
      // chronological for UI
      callback([...messages].reverse());
    });
  },

  onUserChats(userId: string, callback: (chats: DirectChat[]) => void) {
    const q = query(
      collection(db, CHATS),
      where('participants', 'array-contains', userId),
      orderBy('updatedAt', 'desc'),
      limit(30)
    );

    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DirectChat));
    });
  },

  async listUsersForPicker(currentUserId: string): Promise<
    { id: string; displayName: string; email: string; photoURL?: string }[]
  > {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs
      .filter((d) => d.id !== currentUserId)
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          displayName: data.displayName || 'Usuário',
          email: data.email || '',
          photoURL: data.photoURL,
        };
      })
      .slice(0, 100);
  },
};
