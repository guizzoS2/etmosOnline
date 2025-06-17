import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { creatureService, userService } from '../services/firestore';
import type { Creature } from '../types';
import { FiPlus, FiSearch } from 'react-icons/fi';
import CreatureCard from '../components/ui/CreatureCard';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import Modal from '../components/Modal';

export default function NewBestiary() {
    const { user } = useAuth();
    const [creatures, setCreatures] = useState<Creature[]>([]);
    const [creators, setCreators] = useState<{[key: string]: {displayName: string, email: string}}>({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('Recentes');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [creatureToDelete, setCreatureToDelete] = useState<Creature | null>(null);

    useEffect(() => {
        setLoading(true);
        const unsubscribe = creatureService.onAllCreaturesChange(allCreatures => {
            setCreatures(allCreatures);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const fetchCreators = async () => {
            const creatorIds = [...new Set(creatures.map(c => c.createdBy).filter(id => id && !creators[id]))];
            if (creatorIds.length > 0) {
                const creatorsData = await userService.getByIds(creatorIds);
                setCreators(prev => ({ ...prev, ...creatorsData }));
            }
        };

        if (creatures.length > 0) {
            fetchCreators();
        }
    }, [creatures, creators]);
    
    // Filtering and Sorting Logic
    const filteredAndSortedCreatures = creatures
    .filter(creature => {
        // Privacy filter: show public creatures or private creatures created by the current user
        if (creature.isPrivate && creature.createdBy !== user?.id) {
            return false;
        }

        const searchMatch = creature.nome.toLowerCase().includes(searchTerm.toLowerCase());
        const tagMatch = selectedTags.length === 0 || (creature.tags && selectedTags.every(tag => creature.tags.includes(tag)));
        
        if (sortBy === 'Favoritados') {
            const favoriteMatch = user ? creature.favoritedBy?.includes(user.id) : false;
            return favoriteMatch && searchMatch && tagMatch;
        }
        
        if (sortBy === 'Meus') {
            const ownMatch = user ? creature.createdBy === user.id : false;
            return ownMatch && searchMatch && tagMatch;
        }

        return searchMatch && tagMatch;
    })
    .sort((a, b) => {
        switch (sortBy) {
            case 'Mais Votados':
                return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes);
            case 'Nome A-Z':
                return a.nome.localeCompare(b.nome);
            case 'Recentes':
            default:
                if (a.createdAt && b.createdAt) {
                    return b.createdAt.toMillis() - a.createdAt.toMillis();
                }
                return 0;
        }
    });

    const handleDeleteRequest = (creature: Creature) => {
        setCreatureToDelete(creature);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!creatureToDelete) return;
        try {
            await creatureService.remove(creatureToDelete.id!);
            setIsDeleteModalOpen(false);
            setCreatureToDelete(null);
        } catch (error) {
            console.error("Failed to delete creature:", error);
            alert("Erro ao excluir a criatura.");
        }
    };

    const handleTagClick = (tag: string) => {
        setSelectedTags(prev => 
            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
        );
    };

    const allTags = ["Boss", "Minion", "Folclore", "Terror", "Fantasia", "Hostil", "Amigável", "Mágico", "Animal", "Humanoide", "Etéreo", "Ancestral"];

    return (
        <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
            <Header />
            <main className="content-safe pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Top Section */}
                    <section className="mb-8">
                        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                            <h1 className="text-4xl font-serif font-bold text-gold">Bestiário da Comunidade</h1>
                            <Link to="/bestiary/new" className="px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#6a4ca6]  transition-colors flex items-center gap-2">
                                <FiPlus /> Criar Nova Criatura
                            </Link>
                        </div>
                    </section>
                    
                    {/* Filters Section */}
                    <section className="mb-8 p-4 bg-[#1A1625] rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                            {/* Search */}
                            <div className="md:col-span-1">
                                <label htmlFor="search" className="block text-sm font-medium text-gray-400 mb-2">Buscar criatura...</label>
                                <div className="relative">
                                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        id="search"
                                        type="text"
                                        placeholder="Buscar por nome..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 rounded-md bg-[#231F32] text-white placeholder-gray-500 border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
                                    />
                                </div>
                            </div>
                            {/* Sort By */}
                            <div className="md:col-span-1">
                                <label htmlFor="sort" className="block text-sm font-medium text-gray-400 mb-2">Ordenar por</label>
                                <select 
                                    id="sort"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full px-4 py-2 rounded-md bg-[#231F32] text-white border border-transparent focus:outline-none focus:ring-2 focus:ring-[#8A63D2]"
                                >
                                    <option>Recentes</option>
                                    <option>Mais Votados</option>
                                    <option>Nome A-Z</option>
                                    <option>Favoritados</option>
                                    <option>Meus</option>
                                </select>
                            </div>
                        </div>
                         {/* Tags Filter */}
                         <div className="mt-4">
                                <h4 className="text-sm font-medium text-gray-400 mb-2">Filtrar por Tags</h4>
                                <div className="flex flex-wrap gap-2">
                                    {allTags.map(tag => (
                                        <button 
                                            key={tag}
                                            onClick={() => handleTagClick(tag)}
                                            className={`px-3 py-1 text-sm rounded-full transition-colors border border-transparent hover:border-gold ${
                                                selectedTags.includes(tag)
                                                    ? 'bg-lilac text-white'
                                                    : 'bg-[#231F32] text-gray-300 hover:bg-[#3a334c]'
                                            }`}
                                        >
                                            {tag}
                                        </button>
                                    ))}
                                </div>
                            </div>
                    </section>

                    {/* Creature List */}
                    <section>
                        {loading ? (
                            <p className="text-center text-gray-400">Carregando criaturas...</p>
                        ) : filteredAndSortedCreatures.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredAndSortedCreatures.map(creature => (
                                    <CreatureCard 
                                        key={creature.id} 
                                        creature={creature} 
                                        userId={user?.id}
                                        creatorName={creators[creature.createdBy]?.displayName || 'Desconhecido'}
                                        onDelete={() => handleDeleteRequest(creature)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-400 bg-[#1A1625] p-8 rounded-lg">Nenhuma criatura encontrada. Tente ajustar seus filtros ou crie a sua!</p>
                        )}
                    </section>
                </div>
            </main>
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Deletar Criatura?"
            >
                <div className="space-y-4">
                    <p className="text-gray-300">
                        Você tem certeza que quer deletar a criatura <strong className="font-bold">{creatureToDelete?.nome}</strong>? 
                        Esta ação é irreversível.
                    </p>
                    <div className="flex justify-end gap-4 pt-4">
                        <button
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="px-4 py-2 rounded-md bg-white/10 text-white font-bold hover:bg-white/20"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleDeleteConfirm}
                            className="px-4 py-2 rounded-md bg-red-600 text-white font-bold hover:bg-red-700"
                        >
                            Sim, Deletar
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
} 