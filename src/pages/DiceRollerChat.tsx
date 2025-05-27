import React, { useState, useRef, useEffect } from 'react';

const ATTRIBUTES = [
  { name: 'Alma', value: 2, color: 'from-purple-400 to-purple-700', icon: '🜁' },
  { name: 'Corpo', value: 4, color: 'from-green-400 to-green-700', icon: '🜂' },
  { name: 'Mente', value: 0, color: 'from-blue-400 to-blue-700', icon: '🜃' },
];

function getTimeAgo(date: Date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `há -${diff} segundo${diff !== 1 ? 's' : ''}`;
  if (diff < 3600) return `há -${Math.floor(diff / 60)} minuto${diff < 120 ? '' : 's'}`;
  return `há -${Math.floor(diff / 3600)} hora${diff < 7200 ? '' : 's'}`;
}

export default function DiceRollerChat() {
  const [history, setHistory] = useState<
    { user: string; formula: string; rolls: number[]; bonus: number; result: number; date: Date; attr: string }[]
  >([]);
  const chatRef = useRef<HTMLDivElement>(null);

  const handleRoll = (attrObj: typeof ATTRIBUTES[number]) => {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const bonus = attrObj.value;
    const result = d1 + d2 + bonus;
    setHistory([
      ...history,
      {
        user: 'Usuário',
        formula: `2d6+${bonus} (${d1}, ${d2})`,
        rolls: [d1, d2],
        bonus,
        result,
        date: new Date(),
        attr: attrObj.name,
      },
    ]);
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl mx-auto">
      {/* Chat de rolagens */}
      <div ref={chatRef} className="flex-1 flex flex-col gap-4 h-96 overflow-y-auto pr-2">
        {history.length === 0 && (
          <div className="text-gray-400 text-center mt-8">Nenhuma rolagem ainda.</div>
        )}
        {history.map((h, i) => (
          <div key={i} className="flex items-center bg-etmos-dark/80 rounded-xl shadow border border-etmos-gold/30 px-6 py-4">
            <div className="flex-1">
              <div className="font-bold text-etmos-gold">{h.user}</div>
              <div className="text-sm text-gray-300">{h.formula}</div>
              <div className="text-xs text-gray-400 mt-1">{getTimeAgo(h.date)}</div>
            </div>
            <div className="text-3xl font-extrabold text-etmos-gold ml-6">{h.result}</div>
          </div>
        ))}
      </div>
      {/* Painel de atributos moderno */}
      <div className="w-full md:w-64 flex flex-col gap-6 bg-etmos-purple/80 rounded-xl shadow-lg border-2 border-etmos-gold p-6">
        <div className="flex flex-col gap-4">
          {ATTRIBUTES.map(attr => (
            <button
              key={attr.name}
              onClick={() => handleRoll(attr)}
              className={`group flex items-center justify-between px-5 py-3 rounded-xl font-bold text-lg border-2 border-etmos-gold bg-gradient-to-r ${attr.color} text-white shadow-lg hover:scale-105 hover:shadow-2xl transition-transform focus:outline-none focus:ring-2 focus:ring-etmos-gold`}
            >
              <span className="flex items-center gap-3">
                <span className="text-2xl group-hover:scale-125 transition-transform">{attr.icon}</span>
                {attr.name}
              </span>
              <span className="text-xl font-extrabold bg-etmos-gold text-etmos-dark rounded-lg px-3 py-1 ml-2 shadow group-hover:bg-yellow-400 transition">{attr.value}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
} 