import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FiUser, 
  FiMenu, 
  FiX, 
  FiClock, 
  FiSun, 
  FiSunset, 
  FiMoon, 
  FiStar,
  FiHeart,
  FiZap,
  FiShield,
  FiPlus
} from 'react-icons/fi';

// TODO: Replace with Firebase data
// Sample data - COMMENTED OUT FOR FIREBASE INTEGRATION
/*
const campaignData = {
  id: '1',
  name: 'Ausentes',
  description: 'Alunos começaram a desaparecer da escola, e você precisa descobrir o que está acontecendo.',
  players: [
    {
      id: '1',
      name: 'João',
      character: {
        name: 'Virgil, Filho de Fênix',
        level: 1,
        hitPoints: { current: 85, max: 100 },
        stress: { current: 3, max: 10 }
      }
    },
    {
      id: '2', 
      name: 'Maria',
      character: {
        name: 'Liv, a Popular',
        level: 1,
        hitPoints: { current: 72, max: 80 },
        stress: { current: 1, max: 8 }
      }
    },
    {
      id: '3',
      name: 'Pedro',
      character: null
    },
    {
      id: '4',
      name: 'Ana',
      character: {
        name: 'Zara Tempestade',
        level: 1,
        hitPoints: { current: 90, max: 90 },
        stress: { current: 5, max: 9 }
      }
    }
  ]
};
*/

// Temporary placeholder until Firebase integration
const campaignData = {
  id: '1',
  name: 'Campanha',
  description: 'Carregando dados da campanha...',
  players: [] as any[]
};

const sampleMagicCards = [
  {
    id: '1',
    name: 'Bola de Fogo',
    type: 'Ataque',
    cost: 3,
    description: 'Causa 2d6 de dano de fogo em área',
    icon: <FiZap className="text-red-400" />
  },
  {
    id: '2',
    name: 'Escudo Místico',
    type: 'Defesa',
    cost: 2,
    description: 'Absorve até 15 pontos de dano',
    icon: <FiShield className="text-blue-400" />
  },
  {
    id: '3',
    name: 'Cura Menor',
    type: 'Cura',
    cost: 1,
    description: 'Restaura 1d4+2 pontos de vida',
    icon: <FiHeart className="text-green-400" />
  },
  {
    id: '4',
    name: 'Raio Lunar',
    type: 'Ataque',
    cost: 4,
    description: 'Ataque mágico que ignora armadura',
    icon: <FiStar className="text-purple-400" />
  },
  {
    id: '5',
    name: 'Velocidade',
    type: 'Buff',
    cost: 2,
    description: 'Dobra a velocidade por 3 turnos',
    icon: <FiZap className="text-yellow-400" />
  }
];

const timePeriodsData = [
  { id: 'morning', name: 'Manhã', icon: <FiSun />, checked: true },
  { id: 'afternoon', name: 'Tarde', icon: <FiSunset />, checked: true },
  { id: 'evening', name: 'Noite', icon: <FiMoon />, checked: false },
  { id: 'night', name: 'Madrugada', icon: <FiStar />, checked: false }
];

export default function Campaign() {
  const { id } = useParams();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draggedCard, setDraggedCard] = useState(null);
  const [playerBoards, setPlayerBoards] = useState<{[key: string]: any[]}>({});
  const [timePeriods, setTimePeriods] = useState(timePeriodsData);
  
  const currentPlayer = campaignData.players.find(p => p.name === (user?.displayName || 'João'));
  const isGM = true; // TODO: Check if user is GM

  const handleDragStart = (e: React.DragEvent, card: any) => {
    setDraggedCard(card);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, playerId: string) => {
    e.preventDefault();
    if (draggedCard && playerId === currentPlayer?.id) {
      setPlayerBoards((prev: any) => ({
        ...prev,
        [playerId]: [...(prev[playerId] || []), draggedCard]
      }));
      setDraggedCard(null);
    }
  };

  const removeCardFromBoard = (playerId: string, cardIndex: number) => {
    setPlayerBoards((prev: any) => ({
      ...prev,
      [playerId]: prev[playerId]?.filter((_: any, index: number) => index !== cardIndex) || []
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-etmos-dark via-etmos-purple to-black text-white font-sans">
      {/* Header */}
      <header className="fixed w-full z-20 top-0 left-0 bg-etmos-dark/70 backdrop-blur border-b border-etmos-gold/30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
          <div className="flex items-center gap-8">
            <div className="text-2xl font-serif font-bold text-etmos-gold tracking-wide">Etmos RPG</div>
            <Link to="/" className="text-etmos-gold font-semibold hover:underline text-lg">Home</Link>
            <Link to="/dashboard" className="text-etmos-gold font-semibold hover:underline text-lg">Dash</Link>
            <span className="text-etmos-gold font-semibold text-lg border-b-2 border-etmos-gold">{campaignData.name}</span>
          </div>
          <nav className="flex gap-4 items-center">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg bg-etmos-gold text-etmos-dark hover:bg-opacity-90 transition"
            >
              {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
            <Link to="/profile" className="ml-4 flex items-center justify-center w-10 h-10 rounded-full bg-etmos-gold text-etmos-dark font-bold text-xl shadow hover:bg-opacity-90 transition">
              <FiUser size={28} />
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex pt-20">
        {/* Main Content */}
        <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'mr-80' : 'mr-0'}`}>
          <div className="p-6">
            {/* Player Board Section */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Mesa de Jogo</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {campaignData.players.map((player) => (
                  <div
                    key={player.id}
                    className={`bg-etmos-purple/80 rounded-xl p-6 border-2 min-h-[200px] ${
                      player.id === currentPlayer?.id 
                        ? 'border-etmos-gold shadow-lg' 
                        : 'border-etmos-gold/40'
                    }`}
                    onDragOver={player.id === currentPlayer?.id ? handleDragOver : undefined}
                    onDrop={player.id === currentPlayer?.id ? (e) => handleDrop(e, player.id) : undefined}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <FiUser className="text-etmos-gold" size={20} />
                      <h3 className="text-lg font-bold text-etmos-gold">{player.name}</h3>
                      {player.id === currentPlayer?.id && (
                        <span className="text-xs bg-etmos-gold text-etmos-dark px-2 py-1 rounded-full font-bold">
                          Você
                        </span>
                      )}
                    </div>
                    
                    {/* Player's Cards */}
                    <div className="grid grid-cols-2 gap-2">
                      {(playerBoards[player.id] || []).map((card, index) => (
                        <div
                          key={index}
                          className="bg-etmos-dark/60 rounded-lg p-3 border border-etmos-gold/40 relative group"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {card.icon}
                            <span className="text-sm font-bold text-etmos-gold">{card.name}</span>
                          </div>
                          <p className="text-xs text-gray-300">{card.description}</p>
                          {player.id === currentPlayer?.id && (
                            <button
                              onClick={() => removeCardFromBoard(player.id, index)}
                              className="absolute top-1 right-1 text-red-400 opacity-0 group-hover:opacity-100 transition"
                            >
                              <FiX size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {player.id === currentPlayer?.id && (playerBoards[player.id] || []).length === 0 && (
                      <div className="text-center text-gray-400 py-8 border-2 border-dashed border-etmos-gold/40 rounded-lg">
                        Arraste suas cartas mágicas aqui
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Character Information Section */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Personagens</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {campaignData.players.map((player) => (
                  <div key={player.id} className="bg-etmos-purple/80 rounded-xl p-4 border border-etmos-gold/40">
                    <div className="flex items-center gap-2 mb-3">
                      <FiUser className="text-etmos-gold" size={16} />
                      <span className="font-bold text-etmos-gold">{player.name}</span>
                    </div>
                    
                    {player.character ? (
                      <div className="space-y-2">
                        <h4 className="font-bold text-white">{player.character.name}</h4>
                        <div className="text-sm text-gray-300">
                          <div>Nível: {player.character.level}</div>
                          <div className="flex items-center gap-1">
                            <FiHeart className="text-red-400" size={12} />
                            HP: {player.character.hitPoints.current}/{player.character.hitPoints.max}
                          </div>
                          <div className="flex items-center gap-1">
                            <FiZap className="text-yellow-400" size={12} />
                            Stress: {player.character.stress.current}/{player.character.stress.max}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        {player.id === currentPlayer?.id ? (
                          <button className="px-3 py-2 bg-etmos-gold text-etmos-dark rounded-lg font-bold text-sm hover:bg-opacity-90 transition flex items-center gap-1 mx-auto">
                            <FiPlus size={14} />
                            Adicionar Personagem
                          </button>
                        ) : (
                          <span className="text-gray-400 text-sm">Sem personagem</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Time Tracker Section */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-etmos-gold mb-6 font-serif">Período do Dia</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {timePeriods.map((period) => (
                  <div key={period.id} className="bg-etmos-purple/80 rounded-xl p-6 border border-etmos-gold/40 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="text-3xl text-etmos-gold">
                        {period.icon}
                      </div>
                      <h3 className="font-bold text-etmos-gold">{period.name}</h3>
                      <div className="flex items-center gap-2">
                        <FiClock className="text-gray-400" size={16} />
                        <input
                          type="checkbox"
                          checked={period.checked}
                          disabled={!isGM}
                          onChange={(e) => {
                            if (isGM) {
                              setTimePeriods(prev => 
                                prev.map(p => 
                                  p.id === period.id 
                                    ? { ...p, checked: e.target.checked }
                                    : p
                                )
                              );
                            }
                          }}
                          className="w-5 h-5 rounded border-2 border-etmos-gold bg-transparent checked:bg-etmos-gold focus:ring-etmos-gold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Collapsible Sidebar - Magic Cards */}
        <div className={`fixed right-0 top-20 h-full w-80 bg-etmos-dark/90 border-l border-etmos-gold/30 transform transition-transform duration-300 z-10 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          <div className="p-6">
            <h3 className="text-xl font-bold text-etmos-gold mb-4 font-serif">Cartas Mágicas</h3>
            <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
              {sampleMagicCards.map((card) => (
                <div
                  key={card.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, card)}
                  className="bg-etmos-purple/80 rounded-lg p-4 border border-etmos-gold/40 cursor-grab active:cursor-grabbing hover:border-etmos-gold transition-all hover:scale-105"
                >
                  <div className="flex items-center gap-3 mb-2">
                    {card.icon}
                    <div>
                      <h4 className="font-bold text-etmos-gold">{card.name}</h4>
                      <span className="text-xs text-gray-400">{card.type} • Custo: {card.cost}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300">{card.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 