import { useEffect, useRef, useState } from 'react';
import { FiSend } from 'react-icons/fi';
import type { Character } from '../../types';
import { useCampaignChat } from '../../hooks/useCampaignChat';

type CampaignChatProps = {
  campaignId: string;
  userId: string | undefined;
  userName: string;
  isGM: boolean;
  /** Used to show a roll under the character's name instead of the player's. */
  campaignCharacters: Character[];
};

/** Campaign chat sidebar: messages, dice rolls and the message box. */
export default function CampaignChat({
  campaignId,
  userId,
  userName,
  isGM,
  campaignCharacters,
}: CampaignChatProps) {
  const { messages, sendMessage } = useCampaignChat(campaignId, userId, isGM);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await sendMessage(newMessage, userName);
    setNewMessage('');
  };

  return (
    <div className="lg:col-span-1 h-full flex flex-col bg-[#1A1625] rounded-lg max-h-[calc(100vh-8rem)] lg:max-h-[calc(100vh-8rem)] max-h-[50vh]">
      <div className="flex-1 p-3 lg:p-4 overflow-y-auto space-y-3 lg:space-y-4">
        {messages.map((msg) => {
          const isCurrentUser = msg.userId === userId;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}
            >
              {!isCurrentUser && <p className="text-sm text-gray-400 ml-2 mb-1">{msg.userName}</p>}
              {msg.type === 'dice' || msg.type === 'private-dice' ? (
                <div className="w-full">
                  {msg.diceResult && (
                    <div className="bg-black/40 rounded-lg p-3 border border-gold/30">
                      <div className="text-yellow-400 font-bold text-xs mb-1">
                        {msg.userName === 'Mestre' || msg.userName.includes('Mestre')
                          ? 'MJ'
                          : campaignCharacters.find((char) => char.userId === msg.userId)?.nome ||
                            msg.userName}
                      </div>
                      <div className="text-gold font-bold text-lg">
                        🎲 {msg.diceResult.dice1} + {msg.diceResult.dice2} + {msg.diceResult.bonus}{' '}
                        = {msg.diceResult.total}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">{msg.diceResult.attribute}</div>
                      {msg.isPrivate && (
                        <div className="text-xs text-purple-400 mt-1">🔒 Rolagem privada</div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className={`max-w-xs rounded-lg px-3 py-2 text-sm lg:max-w-sm lg:text-base ${isCurrentUser ? 'rounded-br-none bg-lilac text-deep-purple' : 'rounded-bl-none border border-lilac/15 bg-[#1A1625] text-gray-200'}`}
                >
                  <p>{msg.message}</p>
                </div>
              )}
              <span className={`text-xs text-gray-500 mt-1 ${isCurrentUser ? 'mr-2' : 'ml-2'}`}>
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
      <form onSubmit={handleSendMessage} className="p-3 lg:p-4 border-t border-white/10">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Digite sua mensagem..."
            className="inter w-full rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 py-2 text-sm text-soft-white placeholder-gray-500 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold lg:px-4 lg:text-base"
          />
          <button
            type="submit"
            className="rounded-lg bg-lilac p-2 font-semibold text-deep-purple transition-colors hover:bg-gold lg:p-3"
          >
            <FiSend size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
