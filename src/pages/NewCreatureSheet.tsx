import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { creatureService, userService } from '../services/firestore';
import type { Creature } from '../types';
import {
  FiUser,
  FiList,
  FiThumbsUp,
  FiThumbsDown,
  FiStar,
  FiPlus,
  FiChevronLeft,
  FiEdit,
  FiTrash2,
  FiLock,
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import UndoToast from '../components/UndoToast';
import {
  PARTICLE_CATEGORIES,
  groupParticlesByCategory,
} from '../components/bestiary/creatureUtils';
import {
  bestiaryNestedClass,
  bestiaryPageClass,
  bestiaryPanelClass,
  bestiaryPrimaryBtnClass,
  bestiarySecondaryBtnClass,
  bestiaryTitleClass,
  getBestiaryListPath,
  type BestiaryLocationState,
} from '../components/bestiary';

export default function NewCreatureSheet() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const listPath = getBestiaryListPath(location.state);
  const listSearch = (location.state as BestiaryLocationState | null)?.listSearch ?? '';

  const [creature, setCreature] = useState<Creature | null>(null);
  const [creatorName, setCreatorName] = useState('');
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  /** Short notice at the bottom: what went wrong and what to do. */
  const [notice, setNotice] = useState<{ id: number; message: string } | null>(null);
  const notify = (message: string) => setNotice({ id: Date.now(), message });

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
        console.error('Failed to fetch creature:', error);
      }
      setLoading(false);
    };
    fetchCreature();
  }, [id, user?.id]);

  // Signed-out visitors get a sign-in link instead of the vote and favorite buttons.
  const handleVote = async (voteType: 'up' | 'down') => {
    if (!user || !creature) return;
    try {
      await creatureService.vote(creature.id!, user.id, voteType);
      setCreature(await creatureService.getById(creature.id!));
    } catch (error) {
      console.error('Failed to vote:', error);
      notify('Não deu para registrar o voto. Confira a conexão e tente de novo.');
    }
  };

  const handleFavorite = async () => {
    if (!user || !creature) return;
    try {
      if (isFavorited) {
        await creatureService.unfavorite(creature.id!, user.id);
        setIsFavorited(false);
      } else {
        await creatureService.favorite(creature.id!, user.id);
        setIsFavorited(true);
      }
    } catch (error) {
      console.error('Failed to update favorite:', error);
      notify(
        isFavorited
          ? 'Não deu para tirar dos favoritos. Confira a conexão e tente de novo.'
          : 'Não deu para favoritar a criatura. Confira a conexão e tente de novo.'
      );
    }
  };

  const handleDelete = async () => {
    if (!creature || !user || user.id !== creature.createdBy) return;

    if (
      window.confirm(
        `Tem certeza que deseja excluir "${creature.nome}"? Esta ação não pode ser desfeita.`
      )
    ) {
      try {
        await creatureService.remove(creature.id!);
        navigate(listPath);
      } catch (error) {
        console.error('Failed to delete creature:', error);
        notify('Não deu para deletar a criatura. Confira a conexão e tente de novo.');
      }
    }
  };

  if (loading) {
    return (
      <div className={`${bestiaryPageClass} flex items-center justify-center`}>
        <p className="inter text-gray-300">Carregando criatura...</p>
      </div>
    );
  }

  if (!creature) {
    return (
      <div className={`${bestiaryPageClass} flex items-center justify-center px-4`}>
        <div className={`${bestiaryPanelClass} max-w-md text-center`}>
          <p className="inter text-gray-300">Criatura não encontrada.</p>
          <Link to={listPath} className={`${bestiaryPrimaryBtnClass} mt-4`}>
            Voltar ao Bestiário
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === creature.createdBy;
  const score = (creature.upvotes || 0) - (creature.downvotes || 0);
  const userVote = user?.id
    ? creature.upvotedBy?.includes(user.id)
      ? 'up'
      : creature.downvotedBy?.includes(user.id)
        ? 'down'
        : null
    : null;

  const groupedParticles = groupParticlesByCategory(creature.particulas);

  return (
    <div className={bestiaryPageClass}>
      <header className="sticky top-0 z-40 border-b border-lilac/20 bg-[#0D0B14] shadow-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={listPath}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
              title="Voltar ao bestiário"
            >
              <FiChevronLeft size={20} />
            </Link>
            <div className="min-w-0">
              <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
                Ficha de criatura
              </p>
              <h1 className="playfair-display flex items-center gap-2 truncate text-xl font-bold text-soft-white sm:text-2xl">
                {creature.nome}
                {creature.isPrivate ? (
                  <FiLock className="shrink-0 text-lilac" title="Criatura Privada" />
                ) : null}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isOwner ? (
              <>
                <Link
                  to={`/bestiary/${creature.id}/edit`}
                  state={{ listSearch }}
                  className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-[#1A1625] hover:text-gold"
                  title="Editar"
                >
                  <FiEdit />
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-[#1A1625] hover:text-red-300"
                  title="Excluir"
                >
                  <FiTrash2 />
                </button>
                <span className="mx-1 hidden h-6 w-px bg-lilac/20 sm:block" />
              </>
            ) : null}
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleVote('up')}
                  className={`rounded-lg p-2 transition-colors hover:bg-[#1A1625] ${
                    userVote === 'up' ? 'text-green-400' : 'text-gray-400 hover:text-green-400'
                  }`}
                >
                  <FiThumbsUp />
                </button>
                <span className="inter w-6 text-center text-sm font-semibold tabular-nums text-soft-white">
                  {score}
                </span>
                <button
                  type="button"
                  onClick={() => handleVote('down')}
                  className={`rounded-lg p-2 transition-colors hover:bg-[#1A1625] ${
                    userVote === 'down' ? 'text-red-300' : 'text-gray-400 hover:text-red-300'
                  }`}
                >
                  <FiThumbsDown />
                </button>
                <button
                  type="button"
                  onClick={handleFavorite}
                  className={`rounded-lg p-2 transition-colors hover:bg-[#1A1625] ${
                    isFavorited ? 'text-gold' : 'text-gray-400 hover:text-gold'
                  }`}
                >
                  <FiStar />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inter rounded-lg px-2 py-2 text-sm font-semibold text-lilac transition-colors hover:bg-[#1A1625] hover:text-gold"
              >
                Entre para votar
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <section className={bestiaryPanelClass}>
          <h2 className={`${bestiaryTitleClass} mb-5 border-b border-lilac/15 pb-3`}>
            Informações básicas
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <InfoItem label="Nome" value={creature.nome} />
            <InfoItem label="Comportamento" value={creature.comportamento} />
            <InfoItem label="Complexidade" value={creature.complexidade} />
            <InfoItem label="Nível" value={creature.nivel} />
          </div>
          <div className="mt-5">
            <p className="inter mb-2 text-xs font-semibold uppercase tracking-wider text-lilac">
              Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {creature.tags.map((tag) => (
                <span
                  key={tag}
                  className="inter rounded-lg border border-lilac/20 bg-[#1A1625] px-3 py-1 text-xs font-semibold text-lilac"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-5">
            <p className="inter mb-2 text-xs font-semibold uppercase tracking-wider text-lilac">
              Descrição
            </p>
            <p className="inter whitespace-pre-wrap leading-relaxed text-gray-300">
              {creature.description}
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
            <FiUser />
            <span className="inter">Criado por {creatorName}</span>
          </div>
        </section>

        <section className={bestiaryPanelClass}>
          <h2 className={`${bestiaryTitleClass} mb-5 border-b border-lilac/15 pb-3`}>Atributos</h2>
          <div className="grid grid-cols-3 gap-4">
            <AttrBlock label="Alma" value={creature.atributos.alma} />
            <AttrBlock label="Corpo" value={creature.atributos.corpo} />
            <AttrBlock label="Mente" value={creature.atributos.mente} />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <LimitBlock
              label="Limite de Ferimento"
              value={creature.limite_ferimento}
              formula={`4 + ${creature.atributos.corpo}`}
            />
            <LimitBlock
              label="Limite de Estresse"
              value={creature.limite_estresse}
              formula={`4 + ${creature.atributos.alma}`}
            />
          </div>
        </section>

        <section className={bestiaryPanelClass}>
          <h2 className={`${bestiaryTitleClass} mb-5 border-b border-lilac/15 pb-3`}>
            Perícias & combate
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InfoBox title="Movimentação" content={creature.movimentacao} />
            <InfoBox title="Comunicação" content={creature.comunicacao} />
            <InfoBox title="Aptidões" content={creature.aptidoes} />
            <InfoBox title="Ataques" content={creature.ataques} />
          </div>
        </section>

        {creature.particulas && creature.particulas.length > 0 ? (
          <section className={bestiaryPanelClass}>
            <h2 className={`${bestiaryTitleClass} mb-5 border-b border-lilac/15 pb-3`}>
              Partículas mágicas
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {PARTICLE_CATEGORIES.map((category) =>
                groupedParticles[category] ? (
                  <div key={category} className={bestiaryNestedClass}>
                    <p className="inter mb-2 text-xs font-semibold uppercase tracking-wider text-lilac">
                      {category}
                    </p>
                    <ul className="space-y-1">
                      {groupedParticles[category].map((name) => (
                        <li
                          key={name}
                          className="inter rounded-lg bg-[#0D0B14] px-2 py-1.5 text-sm text-gray-300"
                        >
                          {name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          </section>
        ) : null}

        <footer className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to="/bestiary/new" state={{ listSearch }} className={bestiaryPrimaryBtnClass}>
            <FiPlus /> Criar Nova Criatura
          </Link>
          <Link to={listPath} className={bestiarySecondaryBtnClass}>
            <FiList /> Voltar ao Bestiário
          </Link>
        </footer>
      </main>
      {notice ? (
        <UndoToast
          key={notice.id}
          message={notice.message}
          duration={8000}
          onDismiss={() => setNotice(null)}
        />
      ) : null}
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={bestiaryNestedClass}>
      <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">{label}</p>
      <p className="inter mt-1 text-lg text-soft-white">{value || '—'}</p>
    </div>
  );
}

function AttrBlock({ label, value }: { label: string; value: number }) {
  return (
    <div className={`${bestiaryNestedClass} text-center`}>
      <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">{label}</p>
      <p className="playfair-display mt-2 text-3xl font-bold text-gold tabular-nums">{value}</p>
    </div>
  );
}

function LimitBlock({ label, value, formula }: { label: string; value: number; formula: string }) {
  return (
    <div className={`${bestiaryNestedClass} text-center`}>
      <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">{label}</p>
      <p className="playfair-display mt-2 text-3xl font-bold text-soft-white">{value}</p>
      <p className="inter mt-1 text-xs text-gray-500">{formula}</p>
    </div>
  );
}

function InfoBox({ title, content }: { title: string; content: string }) {
  return (
    <div className={bestiaryNestedClass}>
      <p className="inter mb-2 text-xs font-semibold uppercase tracking-wider text-lilac">
        {title}
      </p>
      <p className="inter whitespace-pre-wrap text-sm text-gray-300">
        {content || 'Não especificado'}
      </p>
    </div>
  );
}
