import React, { useState, useRef, useEffect } from 'react';
import DiceRollerChat from './DiceRollerChat';

function timeAgo(minutesAgo: number) {
  if (minutesAgo < 1) return 'Agora';
  if (minutesAgo < 60) return `Há ${minutesAgo}m`;
  if (minutesAgo < 60 * 24) return `Há ${Math.floor(minutesAgo / 60)}h`;
  return `Há ${Math.floor(minutesAgo / 60 / 24)}d`;
}

export function FeaturesAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const features = [
    {
      title: 'Sistema de Dados',
      content: <DiceRollerChat />,
    },
    {
      title: 'Chat ao Vivo',
      content: <ChatDemo />,
    },
    // Adicione mais funcionalidades aqui...
  ];

  return (
    <div className="flex flex-col gap-4 max-w-3xl mx-auto">
      {features.map((feature, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={feature.title}
            className={`border-2 border-etmos-gold rounded-2xl bg-etmos-purple/70 shadow-lg transition-all duration-300 ${isOpen ? 'ring-2 ring-etmos-gold/60' : ''}`}
          >
            <button
              className="w-full flex justify-between items-center px-6 py-4 font-bold text-etmos-gold font-serif text-lg focus:outline-none hover:bg-etmos-gold/10 transition rounded-2xl"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span className="flex items-center gap-2">
                <span className="text-xl">{feature.title}</span>
              </span>
              <span
                className={`ml-2 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}
              >
                ▼
              </span>
            </button>
            <div
              className={`overflow-hidden transition-all duration-500 ${isOpen ? 'max-h-[1000px] py-4 opacity-100' : 'max-h-0 py-0 opacity-0'}`}
            >
              <div className="px-4 animate-fade-in">
                {feature.content}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ChatDemo com scroll automático
function ChatDemo() {
  // Simulando o usuário logado
  const currentUser = 'Você';
  const now = Date.now();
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
  }, [messages]);
  return (
    <div className="bg-etmos-dark/90 rounded-2xl p-4 border-2 border-etmos-gold max-w-2xl mx-auto shadow-lg w-full">
      <div className="mb-3 text-etmos-gold font-bold text-lg">Chat de Sessão</div>
      <div ref={chatRef} className="space-y-3 max-h-40 overflow-y-auto pr-2">
        {messages.map((msg, i) => {
          const isUser = msg.user === currentUser;
          return (
            <div key={i} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} w-full`}>
              <div className={`flex items-center gap-2 ${isUser ? 'justify-end' : ''}`}>
                <span className={`text-xs font-semibold ${isUser ? 'text-amber-300' : 'text-etmos-gold'}`}>{msg.user}</span>
                <span className="text-xs text-gray-400">{timeAgo(msg.minutesAgo)}</span>
              </div>
              <span className={`rounded-2xl px-4 py-2 shadow border border-etmos-gold/40 max-w-xs break-words ${isUser ? 'bg-yellow-400/80 text-etmos-dark ml-auto' : 'bg-etmos-purple/70 text-white'}`}>
                {msg.text}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex w-full">
        <input
          type="text"
          placeholder="Digite sua mensagem..."
          className="flex-1 px-3 py-2 rounded-l-2xl bg-etmos-dark border-2 border-etmos-gold text-white focus:ring-2 focus:ring-etmos-gold transition"
          disabled
        />
        <button className="px-5 py-2 rounded-r-2xl bg-gradient-to-r from-etmos-gold to-yellow-400 text-etmos-dark font-bold shadow hover:scale-105 transition-transform" disabled>
          Enviar
        </button>
      </div>
      <div className="text-xs text-gray-400 mt-2 text-center">*Demo visual, envio desabilitado</div>
    </div>
  );
} 