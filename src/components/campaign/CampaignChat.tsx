import { useEffect, useRef, useState } from 'react';
import { FiAlertTriangle, FiSend } from 'react-icons/fi';
import type { Character, ChatMessage } from '../../types';
import { useCampaignChat } from '../../hooks/useCampaignChat';
import RollComposer from './RollComposer';
import D6Icon from '../icons/D6Icon';
import RollResultCard from './RollResultCard';
import { privateRollLabel, type RollSource } from './rolls';

type CampaignChatProps = {
  campaignId: string;
  userId: string | undefined;
  userName: string;
  isGM: boolean;
  gmId: string;
  /** Names older rolls that don't carry their source. */
  campaignCharacters: Character[];
  /** What the user can roll for from the chat. */
  rollSources: RollSource[];
  /** Replaces the default sizing (phone tab: full height). */
  className?: string;
  /** False while hidden behind another phone tab. */
  active?: boolean;
  /** How many messages from other people the chat holds, for the unread badge. */
  onMessageCount?: (count: number) => void;
  /** Phone: rolling opens the roll sheet, so the log keeps the room (no composer in the chat). */
  onOpenRoll?: () => void;
};

function rollerName(msg: ChatMessage, gmId: string, characters: Character[]): string {
  if (msg.diceResult?.source) return msg.diceResult.source;
  if (msg.userId === gmId) return 'Mestre';
  return characters.find((c) => c.userId === msg.userId)?.nome || msg.userName;
}

/** Campaign chat sidebar: messages, dice rolls and the message box. */
export default function CampaignChat({
  campaignId,
  userId,
  userName,
  isGM,
  gmId,
  campaignCharacters,
  rollSources,
  className,
  active = true,
  onMessageCount,
  onOpenRoll,
}: CampaignChatProps) {
  const { messages, loaded, feedError, sendMessage } = useCampaignChat(campaignId, userId, isGM);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (active) chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, active]);

  // Only other people's messages count toward "unread": your own roll is not news to you.
  const othersCount = messages.filter((m) => m.userId !== userId).length;
  useEffect(() => {
    if (loaded) onMessageCount?.(othersCount);
  }, [loaded, othersCount, onMessageCount]);

  const send = async () => {
    const text = newMessage;
    if (!text.trim() || sending) return;
    setSending(true);
    setSendFailed(false);
    try {
      await sendMessage(text, userName);
      // Clear only what was sent; anything typed meanwhile stays.
      setNewMessage((current) => (current === text ? '' : current));
    } catch (err) {
      console.error('Error sending chat message:', err);
      setSendFailed(true);
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    void send();
  };

  return (
    <div
      className={
        className ??
        'lg:col-span-1 h-full flex flex-col bg-[#1A1625] rounded-lg max-h-[calc(100vh-8rem)] lg:max-h-[calc(100vh-8rem)] max-h-[50vh]'
      }
    >
      {feedError ? (
        <div
          role="alert"
          className="inter m-3 mb-0 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-1.5 text-sm text-red-200 lg:mx-4"
        >
          <FiAlertTriangle size={14} aria-hidden className="shrink-0" />
          <span className="min-w-0 flex-1">O chat parou de atualizar.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-11 font-semibold text-soft-white underline underline-offset-2 hover:text-gold"
          >
            Recarregar
          </button>
        </div>
      ) : null}
      <div
        role="log"
        aria-label="Conversa da mesa"
        // Silent until the history is in, so only new messages are read out.
        aria-live={loaded ? 'polite' : 'off'}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 lg:space-y-4 lg:p-4"
      >
        {!loaded && !feedError ? (
          <p className="inter py-6 text-center text-sm text-gray-400">Carregando conversa...</p>
        ) : null}
        {loaded && messages.length === 0 ? (
          <p className="inter py-6 text-center text-sm text-gray-400">
            Ainda não há mensagens. Role ou escreva para começar a cena.
          </p>
        ) : null}
        {messages.map((msg) => {
          const isCurrentUser = msg.userId === userId;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}
            >
              {!isCurrentUser && !msg.diceResult?.source && (
                <p className="text-sm text-gray-400 ml-2 mb-1">{msg.userName}</p>
              )}
              {(msg.type === 'dice' || msg.type === 'private-dice') && msg.diceResult ? (
                <DiceCard
                  msg={msg}
                  name={rollerName(msg, gmId, campaignCharacters)}
                  privateLabel={privateRollLabel(msg, userId)}
                />
              ) : (
                <div
                  className={`max-w-xs rounded-lg px-3 py-2 text-sm lg:max-w-sm lg:text-base ${isCurrentUser ? 'rounded-br-none bg-lilac text-deep-purple' : 'rounded-bl-none border border-lilac/15 bg-[#1A1625] text-gray-200'}`}
                >
                  <p>{msg.message}</p>
                </div>
              )}
              <span className={`text-xs text-gray-400 mt-1 ${isCurrentUser ? 'mr-2' : 'ml-2'}`}>
                {new Date(msg.timestamp?.toDate()).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>
      {userId && onOpenRoll ? (
        <div className="px-3 pt-2">
          <button
            type="button"
            onClick={onOpenRoll}
            className="inter inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-gold/50 bg-[#110E1B] text-sm font-semibold text-gold transition-colors active:bg-gold/10"
          >
            <D6Icon size={16} />
            Rolar dados
          </button>
        </div>
      ) : userId ? (
        <RollComposer
          campaignId={campaignId}
          userId={userId}
          userName={userName}
          isGM={isGM}
          gmId={gmId}
          sources={rollSources}
          announceResult={false}
        />
      ) : null}
      <form onSubmit={handleSendMessage} className="px-3 pb-3 lg:px-4 lg:pb-4">
        {sendFailed ? (
          <div
            role="alert"
            className="inter mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-1.5 text-sm text-red-200"
          >
            <FiAlertTriangle size={14} aria-hidden className="shrink-0" />
            <span className="min-w-0 flex-1">Não foi enviada. Confira a conexão; o texto ficou aqui.</span>
            <button
              type="button"
              onClick={() => void send()}
              disabled={sending}
              className="min-h-11 font-semibold text-soft-white underline underline-offset-2 hover:text-gold disabled:opacity-50"
            >
              Tentar de novo
            </button>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              if (sendFailed && !e.target.value.trim()) setSendFailed(false);
            }}
            placeholder="Mensagem para a mesa"
            aria-label="Mensagem para a mesa"
            className="inter min-h-11 w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 text-sm text-soft-white placeholder-gray-400 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold lg:px-4 lg:text-base"
          />
          <button
            type="submit"
            aria-label={sending ? 'Enviando mensagem' : 'Enviar mensagem'}
            disabled={!newMessage.trim() || sending}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-lilac text-deep-purple transition-colors hover:bg-gold disabled:bg-[#1A1625] disabled:text-gray-400"
          >
            <FiSend size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

function DiceCard({
  msg,
  name,
  privateLabel,
}: {
  msg: ChatMessage;
  name: string;
  privateLabel: string | null;
}) {
  const r = msg.diceResult!;
  return (
    <RollResultCard
      name={name}
      attribute={r.attribute}
      dice1={r.dice1}
      dice2={r.dice2}
      bonus={r.bonus}
      total={r.total}
      visibilityLabel={privateLabel}
      isPrivate={Boolean(privateLabel)}
    />
  );
}
