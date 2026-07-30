import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { FiMessageSquare, FiSend, FiShare2, FiUserPlus, FiX } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useMessenger } from '../../contexts/MessengerContext';
import {
  campaignService,
  characterService,
  creatureService,
  directMessageService,
  userService,
} from '../../services/firestore';
import type { DirectChat, DirectMessage } from '../../types';
import { chatIdForParticipants } from '../../services/firestore/directMessageService';

const panelClass =
  'flex h-full flex-col border border-lilac/20 bg-[#110E1B] shadow-2xl';
const bubbleMine =
  'ml-auto max-w-[85%] rounded-xl rounded-br-md border border-lilac/20 bg-[#1A1625] px-3 py-2 text-sm text-soft-white';
const bubbleOther =
  'mr-auto max-w-[85%] rounded-xl rounded-bl-md border border-gold/20 bg-[#0D0B14] px-3 py-2 text-sm text-soft-white';

export default function MessengerDrawer() {
  const { user } = useAuth();
  const { isOpen, closeMessenger, activeChatId, setActiveChatId } = useMessenger();

  const [chats, setChats] = useState<DirectChat[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [text, setText] = useState('');
  const [peerNames, setPeerNames] = useState<Record<string, string>>({});
  const [users, setUsers] = useState<
    { id: string; displayName: string; email: string }[]
  >([]);
  const [showNew, setShowNew] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user || !isOpen) return;
    return directMessageService.onUserChats(user.id, setChats);
  }, [user, isOpen]);

  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    return directMessageService.onMessages(activeChatId, setMessages);
  }, [activeChatId]);

  useEffect(() => {
    if (!user || chats.length === 0) return;
    const peerIds = [
      ...new Set(
        chats.flatMap((c) => c.participants.filter((id) => id !== user.id))
      ),
    ];
    if (peerIds.length === 0) return;
    userService.getByIds(peerIds).then((map) => {
      const names: Record<string, string> = {};
      peerIds.forEach((id) => {
        names[id] = map[id]?.displayName || `User ${id.slice(-4)}`;
      });
      setPeerNames(names);
    });
  }, [chats, user]);

  const openNewChat = async (peerId: string) => {
    if (!user) return;
    const chatId = await directMessageService.getOrCreateChat(user.id, peerId);
    setActiveChatId(chatId);
    setShowNew(false);
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !activeChatId || !text.trim()) return;
    setSending(true);
    try {
      await directMessageService.sendMessage({
        chatId: activeChatId,
        senderId: user.id,
        text: text.trim(),
        type: 'text',
      });
      setText('');
    } finally {
      setSending(false);
    }
  };

  const peerIdForActive = () => {
    if (!user || !activeChatId) return null;
    const chat = chats.find((c) => c.id === activeChatId);
    return chat?.participants.find((id) => id !== user.id) || null;
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-[#0D0B14]/80">
      <button
        type="button"
        className="flex-1 cursor-default"
        aria-label="Fechar mensagens"
        onClick={closeMessenger}
      />
      <aside className={`${panelClass} w-full max-w-md`}>
        <header className="flex items-center justify-between border-b border-lilac/20 px-4 py-3">
          <div>
            <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
              Mensagens
            </p>
            <h2 className="playfair-display text-lg font-bold text-gold">Chat direto</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const list = await directMessageService.listUsersForPicker(user.id);
                setUsers(list);
                setShowNew(true);
              }}
              className="rounded-lg border border-lilac/30 bg-[#1A1625] px-2 py-1.5 text-xs font-semibold text-lilac hover:border-gold hover:text-gold"
            >
              Nova
            </button>
            <button
              type="button"
              onClick={closeMessenger}
              className="rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-gray-300 hover:border-gold hover:text-gold"
              aria-label="Fechar"
            >
              <FiX />
            </button>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[8rem_1fr]">
          <div className="max-h-[70vh] overflow-y-auto border-b border-lilac/15 sm:border-b-0 sm:border-r">
            {chats.map((chat) => {
              const peer = chat.participants.find((id) => id !== user.id) || '';
              const active = chat.id === activeChatId;
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setActiveChatId(chat.id || null)}
                  className={`inter block w-full truncate px-3 py-3 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#1A1625] text-gold'
                      : 'text-gray-300 hover:bg-[#1A1625]/60'
                  }`}
                >
                  {peerNames[peer] || 'Conversa'}
                  <span className="mt-0.5 block truncate text-[10px] text-gray-500">
                    {chat.lastMessage || '—'}
                  </span>
                </button>
              );
            })}
            {chats.length === 0 ? (
              <p className="inter p-3 text-xs text-gray-500">Sem conversas ainda.</p>
            ) : null}
          </div>

          <div className="flex min-h-0 flex-col">
            <div className="landing-scroll flex-1 space-y-2 overflow-y-auto p-3">
              {!activeChatId ? (
                <p className="inter text-center text-sm text-gray-500">
                  Selecione ou inicie uma conversa.
                </p>
              ) : (
                messages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isMine={msg.senderId === user.id}
                  />
                ))
              )}
            </div>

            {activeChatId ? (
              <div className="space-y-2 border-t border-lilac/20 p-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="inter inline-flex items-center gap-1 rounded-lg border border-lilac/30 bg-[#1A1625] px-2 py-1.5 text-xs font-semibold text-lilac hover:border-gold hover:text-gold"
                  >
                    <FiShare2 size={12} /> Compartilhar
                  </button>
                  <InviteCampaignButton
                    userId={user.id}
                    peerId={peerIdForActive()}
                    chatId={activeChatId}
                  />
                </div>
                <form onSubmit={handleSend} className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Escreva uma mensagem..."
                    className="inter flex-1 rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2 text-sm text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    className="rounded-lg bg-lilac px-3 text-deep-purple hover:bg-gold disabled:bg-[#1A1625] disabled:text-gray-500"
                    aria-label="Enviar"
                  >
                    <FiSend />
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        </div>
      </aside>

      {showNew ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0D0B14]/90 p-4">
          <div className="max-h-[70vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-lilac/20 bg-[#110E1B] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="playfair-display font-bold text-gold">Nova conversa</h3>
              <button type="button" onClick={() => setShowNew(false)}>
                <FiX className="text-gray-400" />
              </button>
            </div>
            <ul className="space-y-1">
              {users.map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => openNewChat(u.id)}
                    className="inter w-full rounded-lg px-3 py-2 text-left text-sm text-soft-white hover:bg-[#1A1625]"
                  >
                    {u.displayName}
                    <span className="block text-xs text-gray-500">{u.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {shareOpen && activeChatId ? (
        <SharePicker
          userId={user.id}
          chatId={activeChatId}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
    </div>
  );
}

function MessageBubble({
  message,
  isMine,
}: {
  message: DirectMessage;
  isMine: boolean;
}) {
  const bubble = isMine ? bubbleMine : bubbleOther;

  if (message.type === 'character_share' && message.refId) {
    return (
      <div className={bubble}>
        <p className="inter mb-2 text-xs uppercase tracking-wide text-lilac">Personagem</p>
        <Link
          to={`/characters/${message.refId}`}
          className="block rounded-lg border border-gold/20 bg-[#0D0B14] p-3 transition-colors hover:border-gold"
        >
          <span className="playfair-display font-bold text-gold">
            {message.previewLabel || message.text}
          </span>
          <span className="inter mt-1 block text-xs text-gray-400">Abrir ficha →</span>
        </Link>
      </div>
    );
  }

  if (message.type === 'creature_share' && message.refId) {
    return (
      <div className={bubble}>
        <p className="inter mb-2 text-xs uppercase tracking-wide text-lilac">Criatura</p>
        <Link
          to={`/bestiary/${message.refId}`}
          className="block rounded-lg border border-gold/20 bg-[#0D0B14] p-3 transition-colors hover:border-gold"
        >
          <span className="playfair-display font-bold text-gold">
            {message.previewLabel || message.text}
          </span>
          <span className="inter mt-1 block text-xs text-gray-400">Ver no bestiário →</span>
        </Link>
      </div>
    );
  }

  if (message.type === 'campaign_invite' && message.refId) {
    return (
      <div className={bubble}>
        <p className="inter mb-2 text-xs uppercase tracking-wide text-lilac">Convite</p>
        <Link
          to={`/campaigns/${message.refId}`}
          className="block rounded-lg border border-lilac/30 bg-[#0D0B14] p-3 hover:border-gold"
        >
          <span className="playfair-display font-bold text-gold">
            {message.previewLabel || 'Campanha'}
          </span>
          <p className="inter mt-1 text-sm text-gray-300">{message.text}</p>
        </Link>
      </div>
    );
  }

  return <div className={bubble}>{message.text}</div>;
}

function InviteCampaignButton({
  userId,
  peerId,
  chatId,
}: {
  userId: string;
  peerId: string | null;
  chatId: string;
}) {
  const [open, setOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<{ id: string; name: string }[]>([]);

  const load = async () => {
    const list = await campaignService.getByGmId(userId);
    setCampaigns(list.filter((c) => c.id).map((c) => ({ id: c.id!, name: c.name })));
    setOpen(true);
  };

  const sendInvite = async (campaignId: string, name: string) => {
    if (!peerId) return;
    await directMessageService.sendMessage({
      chatId,
      senderId: userId,
      text: `Convite para jogar em "${name}"`,
      type: 'campaign_invite',
      refId: campaignId,
      previewLabel: name,
    });
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={load}
        disabled={!peerId}
        className="inter inline-flex items-center gap-1 rounded-lg border border-lilac/30 bg-[#1A1625] px-2 py-1.5 text-xs font-semibold text-lilac hover:border-gold hover:text-gold disabled:opacity-40"
      >
        <FiUserPlus size={12} /> Convidar
      </button>
      {open ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0D0B14]/90 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-lilac/20 bg-[#110E1B] p-4">
            <div className="mb-3 flex justify-between">
              <h4 className="playfair-display font-bold text-gold">Convidar para campanha</h4>
              <button type="button" onClick={() => setOpen(false)}>
                <FiX />
              </button>
            </div>
            <ul className="space-y-1">
              {campaigns.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => sendInvite(c.id, c.name)}
                    className="inter w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#1A1625]"
                  >
                    {c.name}
                  </button>
                </li>
              ))}
              {campaigns.length === 0 ? (
                <p className="inter text-sm text-gray-500">Você não mestra nenhuma campanha.</p>
              ) : null}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}

function SharePicker({
  userId,
  chatId,
  onClose,
}: {
  userId: string;
  chatId: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'characters' | 'creatures'>('characters');
  const [characters, setCharacters] = useState<{ id: string; nome: string }[]>([]);
  const [creatures, setCreatures] = useState<{ id: string; nome: string }[]>([]);

  useEffect(() => {
    characterService.getByUserId(userId).then((list) =>
      setCharacters(list.filter((c) => c.id).map((c) => ({ id: c.id!, nome: c.nome })))
    );
    const unsub = creatureService.onAllCreaturesChange((list) => {
      setCreatures(
        list
          .filter((c) => c.createdBy === userId && c.id)
          .map((c) => ({ id: c.id!, nome: c.nome }))
      );
    });
    return () => unsub();
  }, [userId]);

  const share = async (type: 'character_share' | 'creature_share', id: string, nome: string) => {
    await directMessageService.sendMessage({
      chatId,
      senderId: userId,
      text: nome,
      type,
      refId: id,
      previewLabel: nome,
    });
    onClose();
  };

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0D0B14]/90 p-4">
      <div className="max-h-[70vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-lilac/20 bg-[#110E1B] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="playfair-display font-bold text-gold">Compartilhar</h4>
          <button type="button" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg border border-lilac/20 bg-[#0D0B14] p-1">
          <button
            type="button"
            onClick={() => setTab('characters')}
            className={`rounded-md px-2 py-1.5 text-xs font-semibold ${
              tab === 'characters' ? 'bg-[#1A1625] text-gold' : 'text-gray-400'
            }`}
          >
            Personagens
          </button>
          <button
            type="button"
            onClick={() => setTab('creatures')}
            className={`rounded-md px-2 py-1.5 text-xs font-semibold ${
              tab === 'creatures' ? 'bg-[#1A1625] text-gold' : 'text-gray-400'
            }`}
          >
            Criaturas
          </button>
        </div>
        <ul className="space-y-1">
          {tab === 'characters'
            ? characters.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => share('character_share', c.id, c.nome)}
                    className="inter w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#1A1625]"
                  >
                    {c.nome}
                  </button>
                </li>
              ))
            : creatures.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => share('creature_share', c.id, c.nome)}
                    className="inter w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#1A1625]"
                  >
                    {c.nome}
                  </button>
                </li>
              ))}
        </ul>
      </div>
    </div>
  );
}

/** Helper for external open-by-user */
export async function openChatWithUser(
  currentUserId: string,
  peerId: string,
  openMessenger: (chatId?: string | null) => void
) {
  const chatId = await directMessageService.getOrCreateChat(currentUserId, peerId);
  openMessenger(chatId);
  return chatIdForParticipants(currentUserId, peerId);
}

export function MessengerFab() {
  const { openMessenger } = useMessenger();
  return (
    <button
      type="button"
      onClick={() => openMessenger()}
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-lilac text-deep-purple shadow-2xl transition-colors hover:bg-gold"
      title="Mensagens"
      aria-label="Abrir mensagens"
    >
      <FiMessageSquare size={20} />
    </button>
  );
}
