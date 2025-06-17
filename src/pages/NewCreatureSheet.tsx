import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { creatureService, userService } from '../services/firestore';
import type { Creature } from '../types';
import { FiUser, FiList, FiThumbsUp, FiThumbsDown, FiStar, FiPlus, FiChevronLeft, FiEdit, FiTrash2, FiLock } from 'react-icons/fi';
import { FaCircleInfo } from 'react-icons/fa6';
import { FaChartBar  } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { magicCardsData } from '../lib/magicCardsData';
import { BsStars } from 'react-icons/bs';

const CreatureSheetHeader: React.FC<{
    creature: Creature;
    userId?: string;
    onVote: (voteType: 'up' | 'down') => void;
    isFavorited: boolean;
    onFavorite: () => void;
    isOwner: boolean;
    onDelete: () => void;
}> = ({ creature, userId, onVote, isFavorited, onFavorite, isOwner, onDelete }) => {
    const navigate = useNavigate();
    const score = (creature.upvotes || 0) - (creature.downvotes || 0);
    const userVote = userId ? (creature.upvotedBy?.includes(userId) ? 'up' : creature.downvotedBy?.includes(userId) ? 'down' : null) : null;

    return (
        <header className="fixed w-full z-40 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg">
            <div className="max-w-5xl mx-auto nav-safe flex justify-between items-center px-4 sm:px-6 lg:px-8 h-20">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/bestiary')} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <FiChevronLeft className="text-gray-300" size={20} />
                    </button>
                    <div className="flex items-center gap-2">
                        <h1 className="text-xl font-bold text-white">{creature.nome}</h1>
                        {creature.isPrivate && <FiLock className="text-gray-400" title="Criatura Privada" />}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {isOwner && (
                        <>
                            <Link to={`/bestiary/${creature.id}/edit`} className="p-2 rounded-full transition-colors text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10" title="Editar">
                                <FiEdit />
                            </Link>
                             <button onClick={onDelete} className="p-2 rounded-full transition-colors text-gray-400 hover:text-red-400 hover:bg-red-500/10" title="Excluir">
                                <FiTrash2 />
                            </button>
                            <div className="h-6 w-px bg-white/20"></div>
                        </>
                    )}
                    <div className="flex items-center gap-1 text-gray-300">
                        <button onClick={() => onVote('up')} className={`p-2 rounded-full transition-colors hover:bg-green-500/10 ${userVote === 'up' ? 'text-green-400' : 'text-gray-400 hover:text-green-400'}`}><FiThumbsUp /></button>
                        <span className="font-semibold w-6 text-center">{score}</span>
                        <button onClick={() => onVote('down')} className={`p-2 rounded-full transition-colors hover:bg-red-500/10 ${userVote === 'down' ? 'text-red-400' : 'text-gray-400 hover:text-red-400'}`}><FiThumbsDown /></button>
                    </div>
                    <div className="h-6 w-px bg-white/20"></div>
                    <button onClick={onFavorite} className={`p-2 rounded-full hover:bg-yellow-500/10 transition-colors ${isFavorited ? 'text-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`}><FiStar /></button>
                </div>
            </div>
        </header>
    );
};

export default function NewCreatureSheet() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [creature, setCreature] = useState<Creature | null>(null);
    const [creatorName, setCreatorName] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [isFavorited, setIsFavorited] = useState(false);

    useEffect(() => {
        if (!id) return;
        const fetchCreature = async () => {
            setLoading(true);
            try {
                const creatureData = await creatureService.getById(id);
                setCreature(creatureData);

                if (creatureData?.createdBy) {
                    const creatorData = await userService.getById(creatureData.createdBy);
                    setCreatorName(creatorData?.displayName || 'Desconhecido');
                }

                if (user?.id && creatureData?.favoritedBy?.includes(user.id)) {
                    setIsFavorited(true);
                }

            } catch (error) {
                console.error("Failed to fetch creature:", error);
            }
            setLoading(false);
        };
        fetchCreature();
    }, [id, user?.id]);

    const handleVote = (voteType: 'up' | 'down') => {
        if (!user) return alert("Você precisa estar logado para votar.");
        if (!creature) return;
        creatureService.vote(creature.id!, user.id, voteType).then(() => {
            // Optimistically update UI or re-fetch
            creatureService.getById(id!).then(setCreature);
        });
    };

    const handleFavorite = () => {
        if (!user) return alert("Você precisa estar logado para favoritar.");
        if (!creature) return;

        if (isFavorited) {
            creatureService.unfavorite(creature.id!, user.id).then(() => setIsFavorited(false));
        } else {
            creatureService.favorite(creature.id!, user.id).then(() => setIsFavorited(true));
        }
    };

    const handleDelete = async () => {
        if (!creature || !user || user.id !== creature.createdBy) return;

        if (window.confirm(`Tem certeza que deseja excluir "${creature.nome}"? Esta ação não pode ser desfeita.`)) {
            try {
                await creatureService.remove(creature.id!);
                navigate('/bestiary');
            } catch (error) {
                console.error("Failed to delete creature:", error);
                alert("Erro ao excluir a criatura.");
            }
        }
    };
    
    if (loading) {
        return <div className="min-h-screen bg-[#0D0B14] flex items-center justify-center"><p className="text-white">Carregando criatura...</p></div>;
    }

    if (!creature) {
        return <div className="min-h-screen bg-[#0D0B14] flex items-center justify-center"><p className="text-white">Criatura não encontrada.</p></div>;
    }

    const isOwner = user?.id === creature.createdBy;

    const tagColorClasses: { [key: string]: string } = {
        'Boss': 'bg-red-200/10 text-red-300 border border-red-400/30',
        'Minion': 'bg-yellow-200/10 text-yellow-300 border border-yellow-400/30',
        'Folclore': 'bg-purple-200/10 text-purple-300 border border-purple-400/30',
        'Terror': 'bg-red-400/10 text-red-200 border border-red-300/30',
        'Fantasia': 'bg-pink-200/10 text-pink-300 border border-pink-400/30',
        'Hostil': 'bg-orange-200/10 text-orange-300 border border-orange-400/30',
        'Amigável': 'bg-green-200/10 text-green-300 border border-green-400/30',
        'Mágico': 'bg-cyan-200/10 text-cyan-300 border border-cyan-400/30',
        'Animal': 'bg-amber-200/10 text-amber-300 border border-amber-400/30',
        'Humanoide': 'bg-lime-200/10 text-lime-300 border border-lime-400/30',
        'Etéreo': 'bg-indigo-200/10 text-indigo-300 border border-indigo-400/30',
        'Ancestral': 'bg-stone-200/10 text-stone-300 border border-stone-400/30',
        'default': 'bg-gray-200/10 text-gray-300 border border-gray-400/30',
    };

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

    return (
        <div className="bg-[#0D0B14] text-gray-300 font-sans">
            <CreatureSheetHeader 
                creature={creature}
                userId={user?.id}
                onVote={handleVote}
                isFavorited={isFavorited}
                onFavorite={handleFavorite}
                isOwner={isOwner}
                onDelete={handleDelete}
            />
            <main className="pt-20 pb-12">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                    
                    {/* Basic Info */}
                    <section>
                        <SectionTitle icon={<FaCircleInfo />} title="Informações Básicas" />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 mt-4">
                            <InfoItem label="Nome" value={creature.nome} />
                            <InfoItem label="Comportamento" value={creature.comportamento} />
                            <InfoItem label="Complexidade" value={creature.complexidade} />
                            <InfoItem label="Nível" value={creature.nivel} />
                        </div>
                        <div className="mt-6">
                            <h4 className="font-semibold text-gray-400 text-sm mb-2">Tags</h4>
                            <div className="flex flex-wrap gap-2">
                                {creature.tags.map(tag => (
                                    <span key={tag} className={`px-3 py-1 text-xs font-semibold rounded-full ${tagColorClasses[tag] || tagColorClasses.default}`}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="mt-6">
                            <h4 className="font-semibold text-gray-400 text-sm mb-2">Descrição</h4>
                            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{creature.description}</p>
                        </div>
                         <div className="mt-6 flex items-center gap-2 text-sm text-gray-500">
                            <FiUser />
                            <span>Criado por {creatorName}</span>
                        </div>
                    </section>
                    
                    {/* Attributes */}
                    <section>
                        <SectionTitle icon={<FaChartBar />} title="Atributos" />
                        <div className="grid grid-cols-3 gap-8 mt-6">
                            <AttributeCircle label="Alma" value={creature.atributos.alma} color="red" />
                            <AttributeCircle label="Corpo" value={creature.atributos.corpo} color="blue" />
                            <AttributeCircle label="Mente" value={creature.atributos.mente} color="purple" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                            <LimitBox label="Limite de Ferimento" value={creature.limite_ferimento} formula={`(4 + ${creature.atributos.corpo})`} />
                            <LimitBox label="Limite de Estresse" value={creature.limite_estresse} formula={`(4 + ${creature.atributos.alma})`} />
                        </div>
                    </section>

                    {/* Other Info */}
                    <section>
                         <SectionTitle icon={<FaCircleInfo />} title="Outras Informações" />
                         <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InfoBox title="Movimentação" content={creature.movimentacao} />
                            <InfoBox title="Comunicação" content={creature.comunicacao} />
                            <InfoBox title="Aptidões" content={creature.aptidoes} />
                            <InfoBox title="Ataques" content={creature.ataques} />
                         </div>
                    </section>

                    {/* Magic Particles */}
                    {creature.particulas && creature.particulas.length > 0 && (
                        <section>
                            <SectionTitle icon={<BsStars />} title="Partículas Mágicas" />
                            <MagicParticleDisplay particulas={creature.particulas} />
                        </section>
                    )}

                    {/* Footer Buttons */}
                    <footer className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/bestiary/new" className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#8A63D2] text-white font-semibold hover:bg-[#6a4ca6] transition-colors">
                            <FiPlus /> Criar Nova Criatura
                        </Link>
                        <button onClick={() => navigate('/bestiary')} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#231F32] text-gray-300 font-bold hover:bg-[#3a334c] transition-colors">
                            <FiList /> Voltar ao Bestiário
                        </button>
                    </footer>

                </div>
            </main>
        </div>
    );
}

// Helper Components
const SectionTitle: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
        <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <span className="text-gold">{icon}</span>
            <h2 className="text-xl font-bold text-gold playfair-display">{title}</h2>
        </div>
);

const InfoItem: React.FC<{ label: string, value: string | number }> = ({ label, value }) => (
    <div>
        <h4 className="font-semibold text-gray-400 text-sm">{label}</h4>
        <p className="text-gray-200 text-lg mt-1">{value}</p>
    </div>
);

const AttributeCircle: React.FC<{ label: string, value: number, color: 'red' | 'blue' | 'purple' }> = ({ label, value, color }) => {
    const colorClasses = {
        red: 'border-red-400/50 text-red-300',
        blue: 'border-blue-400/50 text-blue-300',
        purple: 'border-purple-400/50 text-purple-300',
    };
    return (
        <div className="text-center">
            <div className={`w-24 h-24 mx-auto rounded-full border-4 flex items-center justify-center ${colorClasses[color]}`}>
                <span className="text-4xl font-bold">{value}</span>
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