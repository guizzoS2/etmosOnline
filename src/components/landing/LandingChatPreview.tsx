import { useEffect, useRef } from 'react';

function timeAgo(minutesAgo: number) {
  if (minutesAgo < 1) return 'Agora';
  if (minutesAgo < 60) return `Há ${minutesAgo}m`;
  if (minutesAgo < 60 * 24) return `Há ${Math.floor(minutesAgo / 60)}h`;
  return `Há ${Math.floor(minutesAgo / 60 / 24)}d`;
}

/** Chat demo sólido (adaptado de LandingFeatures ChatDemo). */
export default function LandingChatPreview() {
  const currentUser = 'Você';
  const messages = [
    { user: 'Mestre', text: 'Bem-vindos à sessão de Etmos!', minutesAgo: 120 },
    { user: 'Jogador1', text: 'Estou pronto para a aventura!', minutesAgo: 10 },
    { user: 'Você', text: 'Vamos lá!', minutesAgo: 1 },
  ];
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border-2 border-lilac/30 bg-[#1A1625]">
      <div className="border-b border-gold/20 bg-deep-purple px-4 py-3">
        <h3 className="playfair-display text-lg font-bold text-gold">Chat de Sessão</h3>
        <p className="inter text-xs text-gray-400">Prévia visual — envio desabilitado</p>
      </div>

      <div ref={chatRef} className="flex-1 space-y-3 overflow-y-auto bg-[#0D0B14] p-4">
        {messages.map((msg, i) => {
          const isUser = msg.user === currentUser;
          return (
            <div
              key={`${msg.user}-${i}`}
              className={`flex w-full flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className={`mb-1 flex items-center gap-2 ${isUser ? 'justify-end' : ''}`}>
                <span
                  className={`inter text-xs font-semibold ${isUser ? 'text-gold' : 'text-lilac'}`}
                >
                  {msg.user}
                </span>
                <span className="inter text-xs text-gray-500">{timeAgo(msg.minutesAgo)}</span>
              </div>
              <span
                className={`inter max-w-xs break-words rounded-lg border px-3 py-2 text-sm ${
                  isUser
                    ? 'border-gold/40 bg-gold text-[#0D0B14]'
                    : 'border-lilac/30 bg-[#110E1B] text-soft-white'
                }`}
              >
                {msg.text}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex border-t border-lilac/20 bg-[#110E1B] p-3">
        <input
          type="text"
          placeholder="Digite sua mensagem..."
          disabled
          className="inter flex-1 rounded-l-lg border border-lilac/30 border-r-0 bg-[#0D0B14] px-3 py-2 text-sm text-soft-white placeholder-gray-500"
        />
        <button
          type="button"
          disabled
          className="inter rounded-r-lg border border-gold/40 bg-gold px-4 py-2 text-sm font-bold text-[#0D0B14]"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
