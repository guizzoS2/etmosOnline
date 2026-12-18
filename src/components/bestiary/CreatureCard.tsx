import { useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Creature } from '../../types';
import {
  FiThumbsUp,
  FiThumbsDown,
  FiStar,
  FiArrowUp,
  FiArrowDown,
  FiUser,
  FiTrash2,
  FiLock,
} from 'react-icons/fi';
import { creatureService } from '../../services/firestore';
import { bestiaryCardClass } from './bestiaryClasses';

type CreatureCardProps = {
  creature: Creature;
  userId?: string;
  creatorName: string;
  listSearch: string;
  onDelete: () => void;
  /** Shows what went wrong and how to recover (the page owns the notice). */
  onError: (message: string) => void;
};

export default function CreatureCard({
  creature,
  userId,
  creatorName,
  listSearch,
  onDelete,
  onError,
}: CreatureCardProps) {
  const navigate = useNavigate();

  const [voteState, setVoteState] = useState({
    upvotes: creature.upvotes,
    downvotes: creature.downvotes,
    upvotedBy: [...(creature.upvotedBy || [])],
    downvotedBy: [...(creature.downvotedBy || [])],
  });
  const [isFavorited, setIsFavorited] = useState(
    Boolean(userId && creature.favoritedBy?.includes(userId))
  );

  const handleVote = async (e: MouseEvent, voteType: 'up' | 'down') => {
    e.stopPropagation();
    // Signed-out visitors get a sign-in link instead of these buttons.
    if (!userId) return;

    const originalState = { ...voteState };

    setVoteState((prevState) => {
      const isCurrentlyUpvoted = prevState.upvotedBy.includes(userId);
      const isCurrentlyDownvoted = prevState.downvotedBy.includes(userId);

      let newUpvotes = prevState.upvotes;
      let newDownvotes = prevState.downvotes;
      let newUpvotedBy = [...prevState.upvotedBy];
      let newDownvotedBy = [...prevState.downvotedBy];

      if (voteType === 'up') {
        if (isCurrentlyUpvoted) {
          newUpvotes--;
          newUpvotedBy = newUpvotedBy.filter((id) => id !== userId);
        } else {
          newUpvotes++;
          newUpvotedBy.push(userId);
          if (isCurrentlyDownvoted) {
            newDownvotes--;
            newDownvotedBy = newDownvotedBy.filter((id) => id !== userId);
          }
        }
      } else if (isCurrentlyDownvoted) {
        newDownvotes--;
        newDownvotedBy = newDownvotedBy.filter((id) => id !== userId);
      } else {
        newDownvotes++;
        newDownvotedBy.push(userId);
        if (isCurrentlyUpvoted) {
          newUpvotes--;
          newUpvotedBy = newUpvotedBy.filter((id) => id !== userId);
        }
      }

      return {
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        upvotedBy: newUpvotedBy,
        downvotedBy: newDownvotedBy,
      };
    });

    try {
      await creatureService.vote(creature.id!, userId, voteType);
    } catch (error) {
      console.error('Failed to vote:', error);
      onError('Não deu para registrar o voto. Confira a conexão e tente de novo.');
      setVoteState(originalState);
    }
  };

  const handleFavorite = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!userId) return;

    const originalFavorited = isFavorited;
    setIsFavorited(!originalFavorited);

    try {
      if (originalFavorited) {
        await creatureService.unfavorite(creature.id!, userId);
      } else {
        await creatureService.favorite(creature.id!, userId);
      }
    } catch (error) {
      console.error('Failed to update favorite:', error);
      onError(
        originalFavorited
          ? 'Não deu para tirar dos favoritos. Confira a conexão e tente de novo.'
          : 'Não deu para favoritar a criatura. Confira a conexão e tente de novo.'
      );
      setIsFavorited(originalFavorited);
    }
  };

  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  const score = voteState.upvotes - voteState.downvotes;
  const userVote = userId
    ? voteState.upvotedBy?.includes(userId)
      ? 'up'
      : voteState.downvotedBy?.includes(userId)
        ? 'down'
        : null
    : null;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() =>
        navigate(`/bestiary/${creature.id}`, { state: { listSearch } })
      }
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/bestiary/${creature.id}`, { state: { listSearch } });
        }
      }}
      className={`${bestiaryCardClass} flex h-full cursor-pointer flex-col justify-between text-left`}
    >
      <div>
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="playfair-display pr-2 text-xl font-bold text-gold">
            {creature.nome}
          </h3>
          <div
            className={`inter flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-sm font-bold ${
              score < 0
                ? 'border-red-500/30 bg-[#1A1625] text-red-300'
                : 'border-lilac/30 bg-[#1A1625] text-lilac'
            }`}
          >
            {score < 0 ? <FiArrowDown /> : <FiArrowUp />}
            <span>{score}</span>
          </div>
        </div>

        <p className="inter mb-3 line-clamp-3 text-sm text-gray-400">
          {creature.description}
        </p>

        <div className="mb-4 flex flex-wrap gap-3 text-xs text-gray-500">
          <span className="inter inline-flex items-center gap-1">
            <FiUser /> {creatorName}
            {creature.isPrivate ? <FiLock title="Criatura Privada" /> : null}
          </span>
          <span className="inter text-lilac">Nv. {creature.nivel}</span>
          <span className="inter text-gray-400">{creature.complexidade}</span>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          <StatChip label="Alma" value={creature.atributos.alma} />
          <StatChip label="Corpo" value={creature.atributos.corpo} />
          <StatChip label="Mente" value={creature.atributos.mente} />
        </div>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap gap-2">
          {creature.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inter rounded-lg border border-lilac/20 bg-[#1A1625] px-2 py-1 text-xs font-semibold text-lilac"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {userId ? (
              <>
                <button
                  type="button"
                  onClick={(e) => handleVote(e, 'up')}
                  className={`rounded-lg p-2 transition-colors hover:bg-[#0D0B14] ${
                    userVote === 'up' ? 'text-green-400' : 'text-gray-400 hover:text-green-400'
                  }`}
                  aria-label="Curtir"
                >
                  <FiThumbsUp />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleVote(e, 'down')}
                  className={`rounded-lg p-2 transition-colors hover:bg-[#0D0B14] ${
                    userVote === 'down' ? 'text-red-300' : 'text-gray-400 hover:text-red-300'
                  }`}
                  aria-label="Não curtir"
                >
                  <FiThumbsDown />
                </button>
                <button
                  type="button"
                  onClick={handleFavorite}
                  className={`rounded-lg p-2 transition-colors hover:bg-[#0D0B14] ${
                    isFavorited ? 'text-gold' : 'text-gray-400 hover:text-gold'
                  }`}
                  aria-label="Favoritar"
                >
                  <FiStar />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="inter rounded-lg px-2 py-2 text-sm font-semibold text-lilac transition-colors hover:bg-[#0D0B14] hover:text-gold"
              >
                Entre para votar
              </Link>
            )}
            {userId === creature.createdBy ? (
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-[#0D0B14] hover:text-red-300"
                aria-label="Excluir"
              >
                <FiTrash2 />
              </button>
            ) : null}
          </div>
          <span className="inter text-sm font-semibold text-lilac">Ver ficha →</span>
        </div>
      </div>
    </article>
  );
}

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-lilac/15 bg-[#1A1625] px-2 py-2 text-center">
      <p className="inter text-[10px] font-semibold uppercase tracking-wider text-lilac">
        {label}
      </p>
      <p className="playfair-display text-lg font-bold tabular-nums text-soft-white">{value}</p>
    </div>
  );
}
