import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { creatureService, campaignService, chatService } from '../services/firestore';
import type { Creature, Campaign } from '../types';
import { FiChevronLeft, FiList, FiDribbble } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { BsStars } from 'react-icons/bs';
import { magicCardsData } from '../lib/magicCardsData';
import { FaCircleInfo, FaChartBar } from 'react-icons/fa6';

function getTimeAgo(date: Date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `há ${diff} segundo${diff !== 1 ? 's' : ''}`;
  if (diff < 3600) return `há ${Math.floor(diff / 60)} minuto${diff < 120 ? '' : 's'}`;
  return `há ${Math.floor(diff / 3600)} hora${diff < 7200 ? '' : 's'}`;
}

const DiceResultsDisplay: React.FC<{
  results: Array<{
    id: number;
    attribute: string;
    dice1: number;
    dice2: number;
    attributeValue: number;
    total: number;
    timestamp: Date;
  }>;
  onClear: () => void;
}> = ({ results, onClear }) => {
  if (results.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 max-w-[calc(100vw-2rem)]">
      <div className="bg-[#1A1625] rounded-xl p-3 md:p-4 border border-gold/40 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-lg font-bold text-gold playfair-display">Resultados dos Dados</h4>
        </div>
        <div className="space-y-2 md:space-y-3 max-h-60 md:max-h-80 overflow-y-auto">
          {results.map((result) => (
            <div key={result.id} className="bg-[#231F32] rounded-xl p-4 border border-gold/30 shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-gold">{result.attribute}</span>
                <span className="text-xs text-gray-400">{getTimeAgo(result.timestamp)}</span>
              </div>
              <div className="text-sm text-gray-300 mb-1">
                2d6+{result.attributeValue} ({result.dice1}, {result.dice2})
              </div>
              <div className="text-3xl font-extrabold text-gold">{result.total}</div>
            </div>
          ))}
        </div>
        <button
          onClick={onClear}
          className="mt-3 w-full px-3 py-2 text-sm bg-white/10 text-white rounded-lg hover:bg-white/20 transition"
        >
          Limpar Histórico
        </button>
      </div>
    </div>
  );
};

const CreatureSheetHeader: React.FC<{
    creatureName: string;
    campaignId: string;
    campaignName: string;
}> = ({ creatureName, campaignId, campaignName }) => {
    return (
        <nav className="fixed w-full z-50 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
            <div className="max-w-7xl mx-auto nav-safe flex justify-between items-center">
                <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                    <Link to={`/campaigns/${campaignId}/manage`} className="text-white p-2 rounded-full hover:bg-white/10 transition-colors flex-shrink-0" title="Voltar para Gerenciamento">
                        <FiChevronLeft size={20} />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-lg sm:text-xl font-bold text-white truncate">{creatureName}</h1>
                        <p className="text-xs sm:text-sm text-gray-400 truncate hidden sm:block">{campaignName}</p>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default function CampaignCreatureSheet() {
    const { campaignId, creatureId } = useParams<{ campaignId: string, creatureId: string }>();
    const { user } = useAuth();
    const [creature, setCreature] = useState<Creature | null>(null);
    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [loading, setLoading] = useState(true);
    const [customRollModifier, setCustomRollModifier] = useState(0);
    const [diceResults, setDiceResults] = useState<Array<{
        id: number;
        attribute: string;
        dice1: number;
        dice2: number;
        attributeValue: number;
        total: number;
        timestamp: Date;
    }>>([]);

    useEffect(() => {
        if (!creatureId || !campaignId) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const [creatureData, campaignData] = await Promise.all([
                    creatureService.getById(creatureId),
                    campaignService.getById(campaignId)
                ]);
                setCreature(creatureData);
                setCampaign(campaignData);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
            setLoading(false);
        };
        fetchData();
    }, [creatureId, campaignId]);

    const handleRoll = async (attributeName: string, attributeValue: number) => {
        if (!user || !creature || !campaign) return;

        const dice1 = Math.floor(Math.random() * 6) + 1;
        const dice2 = Math.floor(Math.random() * 6) + 1;
        const total = dice1 + dice2 + attributeValue;

        let rollerDisplayName = user.displayName || 'Usuário';
        if (campaign.gmId && user.id === campaign.gmId) {
            rollerDisplayName = 'GM';
        }
        const formattedAuthor = `${creature.nome} (${rollerDisplayName})`;

        await chatService.sendMessage(campaign.id!, {
            userId: user.id,
            userName: formattedAuthor,
            message: `rolou ${attributeName}`,
            type: 'dice',
            isPrivate: false,
            diceResult: {
                dice1,
                dice2,
                bonus: attributeValue,
                total,
                attribute: attributeName
            }
        });
        
        const result = {
            id: Date.now(),
            attribute: attributeName,
            dice1,
            dice2,
            attributeValue,
            total,
            timestamp: new Date()
        };
        setDiceResults(prev => [result, ...prev.slice(0, 4)]);
    };
    
    const handleCustomRoll = async () => {
        await handleRoll("Rolagem Customizada", customRollModifier);
    };

    if (loading) {
        return <div className="min-h-screen bg-[#0D0B14] flex items-center justify-center"><p className="text-white">Carregando criatura...</p></div>;
    }

    if (!creature || !campaign) {
        return <div className="min-h-screen bg-[#0D0B14] flex items-center justify-center"><p className="text-white">Criatura ou campanha não encontrada.</p></div>;
    }

    return (
        <div className="bg-[#0D0B14] text-gray-300 font-sans min-h-screen">
            <CreatureSheetHeader 
                creatureName={creature.nome}
                campaignId={campaign.id!}
                campaignName={campaign.name}
            />
            <main className="pt-24 pb-12">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                    
                    <section>
                        <SectionTitle icon={<FaChartBar />} title="Atributos & Rolagens" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
                            <AttributeRoller label="Alma" value={creature.atributos.alma} color="red" onRoll={() => handleRoll('Alma', creature.atributos.alma)} />
                            <AttributeRoller label="Corpo" value={creature.atributos.corpo} color="blue" onRoll={() => handleRoll('Corpo', creature.atributos.corpo)} />
                            <AttributeRoller label="Mente" value={creature.atributos.mente} color="purple" onRoll={() => handleRoll('Mente', creature.atributos.mente)} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                            <LimitBox label="Limite de Ferimento" value={creature.limite_ferimento} formula={`(4 + ${creature.atributos.corpo})`} />
                            <LimitBox label="Limite de Estresse" value={creature.limite_estresse} formula={`(4 + ${creature.atributos.alma})`} />
                        </div>
                    </section>
                    
                    <section>
                        <SectionTitle icon={<FiDribbble />} title="Rolagem Customizada" />
                        <div className="mt-6 bg-[#1A1625] p-4 rounded-lg flex items-center justify-center gap-4">
                            <span className="font-bold text-lg">2d6 + </span>
                             <input 
                                type="number" 
                                value={customRollModifier} 
                                onChange={e => setCustomRollModifier(parseInt(e.target.value) || 0)} 
                                className="w-24 p-2 text-center rounded-md bg-[#231F32] text-gray-200 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
                                placeholder="0"
                            />
                            <button onClick={handleCustomRoll} className="p-3 rounded-md bg-lilac text-white hover:bg-[#7B58BC]" title="Rolar 2d6 + modificador">
                                <FiDribbble size={20} />
                            </button>
                        </div>
                    </section>

                    <section>
                        <SectionTitle icon={<FaCircleInfo />} title="Informações Básicas" />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 mt-4">
                            <InfoItem label="Comportamento" value={creature.comportamento} />
                            <InfoItem label="Complexidade" value={creature.complexidade} />
                            <InfoItem label="Nível" value={creature.nivel} />
                        </div>
                        <div className="mt-6">
                            <h4 className="font-semibold text-gray-400 text-sm mb-2">Descrição</h4>
                            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{creature.description}</p>
                        </div>
                    </section>
                    
                    <section>
                          <SectionTitle icon={<FiList />} title="Outras Informações" />
                          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                             <InfoBox title="Movimentação" content={creature.movimentacao} />
                             <InfoBox title="Comunicação" content={creature.comunicacao} />
                             <InfoBox title="Aptidões" content={creature.aptidoes} />
                             <InfoBox title="Ataques" content={creature.ataques} />
                          </div>
                     </section>

                    {creature.particulas && creature.particulas.length > 0 && (
                        <section>
                            <SectionTitle icon={<BsStars />} title="Partículas Mágicas" />
                            <MagicParticleDisplay particulas={creature.particulas} />
                        </section>
                    )}
                </div>
            </main>
            <DiceResultsDisplay results={diceResults} onClear={() => setDiceResults([])} />
        </div>
    );
}

// Helper Components
const SectionTitle: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
    <div className="flex items-center gap-3 border-b-2 border-white/10 pb-2">
        <span className="text-gold">{icon}</span>
        <h2 className="text-xl font-bold text-gray-200">{title}</h2>
    </div>
);

const InfoItem: React.FC<{ label: string, value: string | number }> = ({ label, value }) => (
    <div>
        <h4 className="font-semibold text-gray-400 text-sm">{label}</h4>
        <p className="text-gray-200 text-lg mt-1">{value || 'N/A'}</p>
    </div>
);

const AttributeRoller: React.FC<{ label: string, value: number, color: 'red' | 'blue' | 'purple', onRoll: () => void }> = ({ label, value, color, onRoll }) => {
    const colorClasses = {
        red: 'border-red-400/50 text-red-300',
        blue: 'border-blue-400/50 text-blue-300',
        purple: 'border-purple-400/50 text-purple-300',
    };
    return (
        <div className="text-center group">
            <div className={`w-24 h-24 mx-auto rounded-full border-4 flex items-center justify-center relative ${colorClasses[color]}`}>
                <span className="text-4xl font-bold">{value}</span>
                <button onClick={onRoll} className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" title={`Rolar ${label}`}>
                    <FiDribbble size={32} />
                </button>
            </div>
            <h4 className="mt-3 font-semibold text-gray-300">{label}</h4>
        </div>
    )
};

const LimitBox: React.FC<{ label: string, value: number, formula: string }> = ({ label, value, formula }) => (
    <div className="bg-[#1A1625] p-4 rounded-lg text-center">
        <h4 className="font-semibold text-gray-300">{label}</h4>
        <p className="text-3xl font-bold text-white mt-2">{value}</p>
        <p className="text-sm text-gray-500">{formula}</p>
    </div>
);

const InfoBox: React.FC<{ title: string; content: string; }> = ({ title, content }) => (
    <div className="bg-[#1A1625] p-4 rounded-lg h-full">
        <h3 className="text-md font-semibold text-gray-400 mb-2">{title}</h3>
        <p className="text-gray-200 text-sm whitespace-pre-wrap">{content || 'Não especificado'}</p>
    </div>
);

const allParticles = [
    ...magicCardsData.funcoes,
    ...magicCardsData.objetos,
    ...magicCardsData.caracteristicas,
    ...magicCardsData.complementos
];
const particleMap = new Map(allParticles.map(p => [p.id, { name: p.name, category: p.category }]));

const MagicParticleDisplay: React.FC<{ particulas: string[] }> = ({ particulas }) => {
    const groupedParticles = particulas.reduce((acc, particleId) => {
        const particleInfo = particleMap.get(particleId);
        if (particleInfo) {
            const { category, name } = particleInfo;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(name);
        }
        return acc;
    }, {} as Record<string, string[]>);

    const categories = ['Função', 'Objeto', 'Característica', 'Complemento'];

    return (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {categories.map(category => (
                groupedParticles[category] && (
                    <div key={category}>
                        <h3 className="text-md font-semibold text-teal-400/80 mb-2">{category}</h3>
                        <ul className="space-y-1">
                            {groupedParticles[category].map(name => (
                                <li key={name} className="text-gray-300 bg-[#1A1625] p-2 rounded-md">{name}</li>
                            ))}
                        </ul>
                    </div>
                )
            ))}
        </div>
    );
};

