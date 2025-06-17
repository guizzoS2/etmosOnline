import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Creature } from '../../types';
import { FiThumbsUp, FiThumbsDown, FiStar, FiArrowUp, FiArrowDown, FiUser, FiTrash2, FiLock } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { creatureService } from '../../services/firestore';

interface CreatureCardProps {
    creature: Creature;
    userId?: string;
    creatorName: string;
    onDelete: () => void;
}

const CreatureCard: React.FC<CreatureCardProps> = ({ creature, userId, creatorName, onDelete }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isFavorited, setIsFavorited] = useState(userId && creature.favoritedBy?.includes(userId));
    
    const handleVote = (e: React.MouseEvent, voteType: 'up' | 'down') => {
        e.stopPropagation();
        if (!userId) {
            alert("Você precisa estar logado para votar.");
            return;
        }
        creatureService.vote(creature.id!, userId, voteType);
    };

    const handleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!userId) {
            alert("Você precisa estar logado para favoritar.");
            return;
        }

        if (isFavorited) {
            creatureService.unfavorite(creature.id!, userId);
            setIsFavorited(false);
        } else {
            creatureService.favorite(creature.id!, userId);
            setIsFavorited(true);
        }
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete();
    };
    
    const score = creature.upvotes - creature.downvotes;
    const userVote = userId ? (creature.upvotedBy?.includes(userId) ? 'up' : creature.downvotedBy?.includes(userId) ? 'down' : null) : null;

    const tagColorClasses: { [key: string]: string } = {
        'Boss': 'bg-red-500/20 text-red-300',
        'Minion': 'bg-yellow-500/20 text-yellow-300',
        'Folclore': 'bg-purple-500/20 text-purple-300',
        'Terror': 'bg-red-800/40 text-red-200',
        'Fantasia': 'bg-pink-500/20 text-pink-300',
        'Hostil': 'bg-orange-500/20 text-orange-300',
        'Amigável': 'bg-green-500/20 text-green-300',
        'Mágico': 'bg-cyan-500/20 text-cyan-300',
        'Animal': 'bg-amber-500/20 text-amber-300',
        'Humanoide': 'bg-lime-500/20 text-lime-300',
        'Etéreo': 'bg-indigo-500/20 text-indigo-300',
        'Ancestral': 'bg-stone-500/20 text-stone-300',
        'default': 'bg-gray-500/20 text-gray-300',
    };

    return (
        <div 
            className="bg-[#1A1625] rounded-lg p-5 flex flex-col justify-between h-full cursor-pointer
                       border-2 border-transparent hover:border-gold/50 transition-all duration-300 group"
            onClick={() => navigate(`/bestiary/${creature.id}`)}
        >
            <div>
                {/* Top Row: Name and Score */}
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gold playfair-display pr-4">{creature.nome}</h3>
                    <div className={`flex items-center gap-1 font-bold text-sm px-2 py-1 rounded-full ${score < 0 ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                        {score < 0 ? <FiArrowDown /> : <FiArrowUp />}
                        <span>{score}</span>
                    </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-400 mt-1 line-clamp-3 mb-4">{creature.description}</p>
                
                {/* Creator */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <FiUser />
                    <span>Criado por {creatorName}</span>
                    {creature.isPrivate && <FiLock title="Criatura Privada" />}
                </div>
            </div>

            {/* Bottom Row: Tags and Actions */}
            <div>
                 {/* Tags */}
                 <div className="flex flex-wrap gap-2 mb-4">
                    {creature.tags?.slice(0, 3).map(tag => (
                        <span key={tag} className={`px-2 py-1 text-xs font-semibold rounded-full ${tagColorClasses[tag] || tagColorClasses.default}`}>
                            {tag}
                        </span>
                    ))}
                </div>

                <div className="flex justify-between items-center">
                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                        <button onClick={(e) => handleVote(e, 'up')} className={`p-2 rounded-full transition-colors hover:bg-green-500/10 ${userVote === 'up' ? 'text-green-400' : 'text-gray-400 hover:text-green-400'}`}><FiThumbsUp /></button>
                        <button onClick={(e) => handleVote(e, 'down')} className={`p-2 rounded-full transition-colors hover:bg-red-500/10 ${userVote === 'down' ? 'text-red-400' : 'text-gray-400 hover:text-red-400'}`}><FiThumbsDown /></button>
                        <button onClick={handleFavorite} className={`p-2 rounded-full hover:bg-yellow-500/10 transition-colors ${isFavorited ? 'text-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`}><FiStar /></button>
                        {user && user.id === creature.createdBy && (
                           <button onClick={handleDelete} className="p-2 rounded-full text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"><FiTrash2 /></button>
                        )}
                    </div>

                    {/* View More Link */}
                    <span className="text-lilac text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                        Ver Mais
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CreatureCard; 