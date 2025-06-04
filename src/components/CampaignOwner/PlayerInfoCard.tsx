import { Link } from 'react-router-dom';
import { FiUserMinus, FiExternalLink, FiHeart, FiZap } from 'react-icons/fi';
import type { Character } from '../../types';

interface PlayerInfoCardProps {
  character: Character;
  onRemove: (characterId: string) => void;
}

export default function PlayerInfoCard({
  character,
  onRemove
}: PlayerInfoCardProps) {
  return (
    <div className="bg-etmos-purple/80 rounded-xl p-4 md:p-6 border border-etmos-gold/40 relative">
      {/* Remove Character Button - Owner only */}
      <button
        onClick={() => {
          if (confirm(`Tem certeza que deseja remover ${character.nome} da campanha?`)) {
            onRemove(character.id!);
          }
        }}
        className="absolute top-3 right-3 p-2 text-red-400 hover:text-red-300 transition rounded-lg hover:bg-red-400/10"
        title="Remover personagem da campanha"
      >
        <FiUserMinus size={16} />
      </button>
      
      <div className="flex justify-between items-start mb-3 pr-12">
        <h3 className="font-bold text-etmos-gold text-lg">{character.nome}</h3>
        <div className="flex gap-2">
          <Link 
            to={`/characters/${character.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-etmos-gold hover:text-white transition rounded-lg hover:bg-etmos-gold/10"
            title="Abrir ficha do jogador"
          >
            <FiExternalLink size={16} />
          </Link>
        </div>
      </div>

      {/* Basic Info */}
      <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
        <div>
          <span className="text-gray-400">Nível:</span> {character.nivel}
        </div>
        <div>
          <span className="text-gray-400">Ano:</span> {character.anoEscolar}º
        </div>
        <div>
          <span className="text-gray-400">Idade:</span> {character.idade} anos
        </div>
        <div>
          <span className="text-gray-400">Dados de Empenho:</span> {character.dadosEmpenho}
        </div>
      </div>

      {/* Health and Stress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div className="flex items-center gap-2">
          <FiHeart className="text-red-400" size={16} />
          <span className="text-sm">
            Ferimentos: <span className="font-bold text-white">{character.ferimentos.current}/{character.ferimentos.max}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <FiZap className="text-yellow-400" size={16} />
          <span className="text-sm">
            Estresse: <span className="font-bold text-white">{character.fadiga.current}/{character.fadiga.max}</span>
          </span>
        </div>
      </div>

      {/* Attributes */}
      <div className="grid grid-cols-3 gap-2 mb-3 p-3 bg-etmos-dark/40 rounded-lg">
        <div className="text-center">
          <div className="text-xs text-red-400 font-bold">Alma</div>
          <div className="text-lg font-bold text-white">{character.atributos.alma}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-yellow-400 font-bold">Corpo</div>
          <div className="text-lg font-bold text-white">{character.atributos.corpo}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-blue-400 font-bold">Mente</div>
          <div className="text-lg font-bold text-white">{character.atributos.mente}</div>
        </div>
      </div>

      {/* Selected Cards Count */}
      {character.selectedCards?.length > 0 && (
        <div className="mb-3">
          <div className="text-sm font-bold text-etmos-gold mb-1">
            Partículas Mágicas ({character.selectedCards.length})
          </div>
          <div className="text-xs text-gray-400">
            {character.selectedCards.length} partículas dominadas
          </div>
        </div>
      )}

      {/* Concept Preview */}
      {character.conceito?.basicos && (
        <div className="space-y-1 text-sm text-gray-300">
          <div>
            <span className="text-etmos-gold">Conceito:</span> {character.conceito.basicos.slice(0, 60)}{character.conceito.basicos.length > 60 ? '...' : ''}
          </div>
        </div>
      )}
    </div>
  );
} 