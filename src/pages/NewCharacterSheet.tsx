import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService } from '../services/firestore';
import type { Character } from '../types';
import { FiSave, FiUser, FiHeart, FiZap, FiEye, FiShield, FiPlus, FiMinus, FiInfo, FiMessageSquare } from 'react-icons/fi';

// Reusable component for displaying a stat with a label
const StatDisplay: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className }) => (
  <div className={`bg-[#231F32] p-3 rounded-md ${className}`}>
    <span className="text-sm text-gray-400">{label}</span>
    <p className="font-semibold text-white">{value}</p>
  </div>
);

// Reusable card for sections
const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-[#1A1625] rounded-lg ${className}`}>
    <h3 className="text-lg font-bold text-gold p-4 border-b border-white/10">{title}</h3>
    <div className="p-4 space-y-4">
      {children}
    </div>
  </div>
);

// Reusable component for editable attributes
const AttributeInput: React.FC<{ label: string; value: number; onUpdate: (newValue: number) => void }> = ({ label, value, onUpdate }) => (
  <div className="flex items-center justify-between bg-[#231F32] p-3 rounded-md">
    <label className="font-semibold text-white">{label}</label>
    <div className="flex items-center gap-2">
      <button onClick={() => onUpdate(value - 1)} className="p-1 rounded-full bg-white/10 hover:bg-white/20"><FiMinus size={14} /></button>
      <span className="text-xl font-bold w-8 text-center">{value}</span>
      <button onClick={() => onUpdate(value + 1)} className="p-1 rounded-full bg-white/10 hover:bg-white/20"><FiPlus size={14} /></button>
    </div>
  </div>
);

// Reusable component for text areas
const TextAreaInput: React.FC<{ label: string; value: string; onUpdate: (newValue: string) => void; rows?: number }> = ({ label, value, onUpdate, rows = 3 }) => (
  <div>
    <label className="font-semibold text-white mb-2 block">{label}</label>
    <textarea
      value={value}
      onChange={(e) => onUpdate(e.target.value)}
      rows={rows}
      className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
    />
  </div>
);

const magicCardsData = {
  funcoes: [ { id: 'alterar', name: 'Alterar', abbr: 'Al', category: 'Função' }, { id: 'aprisionar', name: 'Aprisionar', abbr: 'Ar', category: 'Função' }, { id: 'atacar', name: 'Atacar/Ferir', abbr: 'Im', category: 'Função' }, { id: 'atrair', name: 'Atrair/Repelir', abbr: 'Ir', category: 'Função' }, { id: 'banir', name: 'Banir', abbr: 'En', category: 'Função' }, { id: 'controlar', name: 'Controlar', abbr: 'Et', category: 'Função' }, { id: 'destruir', name: 'Destruir', abbr: 'As', category: 'Função' }, { id: 'empoderar', name: 'Empoderar', abbr: 'Em', category: 'Função' }, { id: 'enfraquecer', name: 'Enfraquecer', abbr: 'In', category: 'Função' }, { id: 'invocar', name: 'Invocar/Criar', abbr: 'Ev', category: 'Função' }, { id: 'juntar', name: 'Juntar/Conectar', abbr: 'Un', category: 'Função' }, { id: 'marcar', name: 'Marcar', abbr: 'Es', category: 'Função' }, { id: 'proteger', name: 'Proteger', abbr: 'Am', category: 'Função' }, { id: 'restaurar', name: 'Restaurar', abbr: 'An', category: 'Função' }, { id: 'revelar', name: 'Revelar', abbr: 'Il', category: 'Função' }, { id: 'transmitir', name: 'Transmitir', abbr: 'Or', category: 'Função' }, { id: 'transportar', name: 'Transportar', abbr: 'It', category: 'Função' } ],
  objetos: [ { id: 'abstrato', name: 'Abstrato', abbr: 'Ala', category: 'Objeto' }, { id: 'alma', name: 'Alma', abbr: 'Ani', category: 'Objeto' }, { id: 'animais', name: 'Animais', abbr: 'Ali', category: 'Objeto' }, { id: 'aura', name: 'Aura', abbr: 'Iro', category: 'Objeto' }, { id: 'cadaver', name: 'Cadáver', abbr: 'Eva', category: 'Objeto' }, { id: 'clima', name: 'Clima', abbr: 'Ayu', category: 'Objeto' }, { id: 'comida', name: 'Comida', abbr: 'Ibo', category: 'Objeto' }, { id: 'construcao', name: 'Construção', abbr: 'Omu', category: 'Objeto' }, { id: 'elemento', name: 'Elemento', abbr: 'Eli', category: 'Objeto' }, { id: 'explosao', name: 'Explosão', abbr: 'Epi', category: 'Objeto' }, { id: 'inanimado', name: 'Inanimado', abbr: 'Exa', category: 'Objeto' }, { id: 'informacao', name: 'Informação', abbr: 'Azi', category: 'Objeto' }, { id: 'mente', name: 'Mente/Pensamento', abbr: 'Imu', category: 'Objeto' }, { id: 'pessoa', name: 'Pessoa', abbr: 'Ivi', category: 'Objeto' }, { id: 'sentido', name: 'Sentido', abbr: 'Una', category: 'Objeto' }, { id: 'tecnologia', name: 'Tecnologia', abbr: 'Ina', category: 'Objeto' }, { id: 'tempo', name: 'Tempo', abbr: 'Anu', category: 'Objeto' }, { id: 'terreno', name: 'Terreno', abbr: 'Era', category: 'Objeto' }, { id: 'vegetacao', name: 'Vegetação/Flora', abbr: 'Ora', category: 'Objeto' } ],
  caracteristicas: [ { id: 'acido', name: 'Ácido', abbr: 'Dum', category: 'Característica' }, { id: 'agua', name: 'Água', abbr: 'Quan', category: 'Característica' }, { id: 'ar', name: 'Ar', abbr: 'Aer', category: 'Característica' }, { id: 'armas', name: 'Armas', abbr: 'Impe', category: 'Característica' }, { id: 'cheiro', name: 'Cheiro', abbr: 'Kar', category: 'Característica' }, { id: 'corpo', name: 'Corpo', abbr: 'Phys', category: 'Característica' }, { id: 'dimensional', name: 'Dimensional', abbr: 'Rat', category: 'Característica' }, { id: 'eletrico', name: 'Elétrico', abbr: 'Triz', category: 'Característica' }, { id: 'emocao', name: 'Emoção', abbr: 'Bhas–', category: 'Característica' }, { id: 'escuridao', name: 'Escuridão', abbr: 'Ten', category: 'Característica' }, { id: 'fogo', name: 'Fogo', abbr: 'Ig', category: 'Característica' }, { id: 'forca', name: 'Força', abbr: 'Vib', category: 'Característica' }, { id: 'gravidade', name: 'Gravidade', abbr: 'Ym', category: 'Característica' }, { id: 'idioma', name: 'Idioma', abbr: 'Hin', category: 'Característica' }, { id: 'ilusao', name: 'Ilusão', abbr: 'Alui', category: 'Característica' }, { id: 'loucura', name: 'Loucura', abbr: 'Mok', category: 'Característica' }, { id: 'luz', name: 'Luz', abbr: 'Lum', category: 'Característica' }, { id: 'magia', name: 'Magia', abbr: 'Mag', category: 'Característica' }, { id: 'movimento', name: 'Movimento', abbr: 'Tum', category: 'Característica' }, { id: 'municao', name: 'Munição', abbr: 'Sag', category: 'Característica' }, { id: 'necrotico', name: 'Necrótico', abbr: 'Necro', category: 'Característica' }, { id: 'nojento', name: 'Nojento/Secreção', abbr: 'Apu', category: 'Característica' }, { id: 'paladar', name: 'Paladar', abbr: 'Gus', category: 'Característica' }, { id: 'pedra', name: 'Pedra', abbr: 'Roc', category: 'Característica' }, { id: 'radiacao', name: 'Radiação', abbr: 'Cand', category: 'Característica' }, { id: 'reflexo', name: 'Reflexo/Espelho', abbr: 'Kan', category: 'Característica' }, { id: 'sangue', name: 'Sangue', abbr: 'Hem', category: 'Característica' }, { id: 'som', name: 'Som', abbr: 'Mul', category: 'Característica' }, { id: 'sono', name: 'Sono', abbr: 'Cysg', category: 'Característica' }, { id: 'tecido', name: 'Tecido', abbr: 'Tuni', category: 'Característica' }, { id: 'terra', name: 'Terra', abbr: 'Mun', category: 'Característica' }, { id: 'velocidade', name: 'Velocidade', abbr: 'Ast', category: 'Característica' }, { id: 'veneno', name: 'Veneno', abbr: 'Tox', category: 'Característica' }, { id: 'visao', name: 'Visão', abbr: 'Ocul', category: 'Característica' } ],
  complementos: [ { id: 'maior', name: 'Maior', abbr: 'Mor', category: 'Complemento', requiredLevel: 1 }, { id: 'menor', name: 'Menor', abbr: 'Min', category: 'Complemento', requiredLevel: 1 }, { id: 'circulo', name: 'Círculo/Redoma/Esfera', abbr: 'San', category: 'Complemento', requiredLevel: 1 }, { id: 'parede', name: 'Parede/Barreira/Muralha', abbr: 'Sar', category: 'Complemento', requiredLevel: 1 }, { id: 'objeto_geral', name: 'Objeto em Geral', abbr: 'Sin', category: 'Complemento', requiredLevel: 1 }, { id: 'adicao', name: 'Adição', abbr: 'Ag', category: 'Complemento', requiredLevel: 2 }, { id: 'variacao', name: 'Variação', abbr: 'Ada-', category: 'Complemento', requiredLevel: 3 }, { id: 'negacao', name: 'Negação', abbr: 'No-', category: 'Complemento', requiredLevel: 3 }, { id: 'derivacao', name: 'Derivação', abbr: 'Mut-', category: 'Complemento', requiredLevel: 3 }, { id: 'inerte', name: 'Inerte', abbr: 'Itam', category: 'Complemento', requiredLevel: 4 } ]
};

const MagicCardSelector: React.FC<{
  title: string;
  cards: { id: string; name: string }[];
  selectedCards: string[];
  onToggle: (cardId: string) => void;
}> = ({ title, cards, selectedCards, onToggle }) => (
  <div>
    <h4 className="font-semibold text-white mb-3 text-md">{title}</h4>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {cards.map(card => (
        <label key={card.id} className="flex items-center space-x-2 bg-[#231F32] p-2 rounded-md cursor-pointer hover:bg-white/10 transition-colors">
          <input
            type="checkbox"
            checked={selectedCards.includes(card.id)}
            onChange={() => onToggle(card.id)}
            className="h-4 w-4 rounded bg-white/20 text-[#8A63D2] border-gray-500 focus:ring-[#8A63D2]"
          />
          <span className="text-sm">{card.name}</span>
        </label>
      ))}
    </div>
  </div>
);

export default function NewCharacterSheet() {
  const { characterId } = useParams<{ characterId: string }>();
  const { user } = useAuth();
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!characterId) {
      setError("ID do personagem não encontrado.");
      setLoading(false);
      return;
    }

    const unsubscribe = characterService.onCharacterChange(characterId, (charData) => {
      if (charData) {
        setCharacter(charData);
      } else {
        setError("Personagem não encontrado.");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [characterId]);

  const handleAttributeChange = (attr: 'alma' | 'corpo' | 'mente', value: number) => {
    setCharacter(prev => prev ? { ...prev, atributos: { ...prev.atributos, [attr]: value } } : null);
  };
  
  const handleConceitoChange = (field: keyof Character['conceito'], value: string) => {
    setCharacter(prev => prev ? { ...prev, conceito: { ...prev.conceito, [field]: value } } : null);
  };

  const handleHabilidadesChange = (field: keyof Character['habilidades'], value: string) => {
    setCharacter(prev => prev ? { ...prev, habilidades: { ...prev.habilidades, [field]: value } } : null);
  };

  const handleCardToggle = (cardId: string) => {
    setCharacter(prev => {
      if (!prev) return null;
      const newSelectedCards = prev.selectedCards.includes(cardId)
        ? prev.selectedCards.filter(id => id !== cardId)
        : [...prev.selectedCards, cardId];
      return { ...prev, selectedCards: newSelectedCards };
    });
  };

  if (loading) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Carregando ficha de personagem...</div>;
  if (error) return <div className="min-h-screen bg-[#0D0B14] text-center p-24 text-red-400">{error}</div>;
  if (!character) return <div className="min-h-screen bg-[#0D0B14] text-center p-24">Personagem não encontrado.</div>;

  return (
    <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
      <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/new-dashboard" className="text-xl font-bold text-white">
              Etmos RPG
            </Link>
            <button className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#8A63D2] text-white text-sm font-semibold hover:bg-[#7B58BC] transition-colors">
              <FiSave size={16}/> Salvar Alterações
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-8">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-gold">{character.nome}</h1>
            <p className="text-lg text-gray-400">
              {character.anoEscolar}º Ano • Nível {character.nivel} • {character.idade} anos
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-8">
              <SectionCard title="Informações Básicas">
                <div className="grid grid-cols-2 gap-4">
                  <StatDisplay label="Ano Escolar" value={`${character.anoEscolar}º Ano`} />
                  <StatDisplay label="Nível" value={character.nivel} />
                  <StatDisplay label="Idade" value={character.idade} />
                  <StatDisplay label="Empenho" value={character.dadosEmpenho} />
                </div>
              </SectionCard>

              <SectionCard title="Atributos">
                <AttributeInput label="Alma" value={character.atributos.alma} onUpdate={(v) => handleAttributeChange('alma', v)} />
                <AttributeInput label="Corpo" value={character.atributos.corpo} onUpdate={(v) => handleAttributeChange('corpo', v)} />
                <AttributeInput label="Mente" value={character.atributos.mente} onUpdate={(v) => handleAttributeChange('mente', v)} />
              </SectionCard>
              
              <SectionCard title="Recursos">
                 <StatDisplay label="Fadiga" value={`${character.fadiga.current} / ${character.fadiga.max}`} />
                 <StatDisplay label="Ferimentos" value={`${character.ferimentos.current} / ${character.ferimentos.max}`} />
              </SectionCard>
            </div>

            <div className="md:col-span-2 space-y-8">
               <SectionCard title="Conceito do Personagem">
                <TextAreaInput label="Básicos" value={character.conceito.basicos} onUpdate={(v) => handleConceitoChange('basicos', v)} />
                <TextAreaInput label="Aparência" value={character.conceito.aparencia} onUpdate={(v) => handleConceitoChange('aparencia', v)} />
                <TextAreaInput label="Valores" value={character.conceito.valores} onUpdate={(v) => handleConceitoChange('valores', v)} />
                <TextAreaInput label="Futuro" value={character.conceito.futuro} onUpdate={(v) => handleConceitoChange('futuro', v)} />
              </SectionCard>

              <SectionCard title="Habilidades & Inventário">
                <TextAreaInput label="Origens" value={character.habilidades.origens} onUpdate={(v) => handleHabilidadesChange('origens', v)} />
                <TextAreaInput label="Práticas" value={character.habilidades.praticas} onUpdate={(v) => handleHabilidadesChange('praticas', v)} />
                <TextAreaInput label="Teóricas" value={character.habilidades.teoricas} onUpdate={(v) => handleHabilidadesChange('teoricas', v)} />
                <TextAreaInput label="Inventário" value={character.habilidades.inventario} onUpdate={(v) => handleHabilidadesChange('inventario', v)} rows={5} />
              </SectionCard>

              <SectionCard title="Partículas Mágicas">
                <MagicCardSelector 
                  title="Funções"
                  cards={magicCardsData.funcoes}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
                <MagicCardSelector 
                  title="Objetos"
                  cards={magicCardsData.objetos}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
                 <MagicCardSelector 
                  title="Características"
                  cards={magicCardsData.caracteristicas}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
                 <MagicCardSelector 
                  title="Complementos"
                  cards={magicCardsData.complementos}
                  selectedCards={character.selectedCards}
                  onToggle={handleCardToggle}
                />
              </SectionCard>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
} 