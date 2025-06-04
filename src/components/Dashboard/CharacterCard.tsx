import { Link } from 'react-router-dom';
import { FiUser, FiChevronRight, FiTrash2 } from 'react-icons/fi';
import type { Character } from '../../types';

interface CharacterCardProps {
  character: Character;
  onDelete: (character: Character) => void;
}

export default function CharacterCard({ character, onDelete }: CharacterCardProps) {
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onDelete(character);
  };

  return (
    <div className="relative bg-etmos-purple/90 rounded-xl p-6 shadow-xl border-2 border-etmos-gold hover:scale-[1.02] transition-transform flex flex-col gap-2 group">
      <div className="flex items-center gap-3 mb-2">
        <FiUser className="text-2xl text-etmos-gold" />
        <span className="text-lg font-bold text-etmos-gold font-serif">{character.nome}</span>
      </div>
      <div className="text-gray-200 text-sm">
        {character.anoEscolar}º Ano • Nível {character.nivel} • {character.idade} anos
      </div>
      <div className="text-gray-400 text-xs">
        Criado em: {character.createdAt.toDate().toLocaleDateString('pt-BR')}
      </div>
      
      {/* Action buttons */}
      <div className="absolute top-4 right-4 flex gap-2 opacity-60 group-hover:opacity-100 transition">
        <Link 
          to={`/characters/${character.id}`}
          className="text-etmos-gold hover:text-yellow-300 transition"
          title="Editar personagem"
        >
          <FiChevronRight size={20} />
        </Link>
        <button
          onClick={handleDeleteClick}
          className="text-red-400 hover:text-red-300 transition"
          title="Deletar personagem"
        >
          <FiTrash2 size={18} />
        </button>
      </div>
    </div>
  );
} 