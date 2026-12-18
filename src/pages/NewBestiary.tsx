import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { creatureService, userService } from '../services/firestore';
import type { Creature } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import Modal from '../components/Modal';
import UndoToast from '../components/UndoToast';
import {
  BestiaryToolbar,
  CreatureCard,
  bestiaryPageClass,
  bestiarySecondaryBtnClass,
  BESTIARY_SORT_OPTIONS,
} from '../components/bestiary';

export default function NewBestiary() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [creatures, setCreatures] = useState<Creature[]>([]);
  const [creators, setCreators] = useState<
    Record<string, { displayName: string; email: string }>
  >({});
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [creatureToDelete, setCreatureToDelete] = useState<Creature | null>(null);
  const [deleteFailed, setDeleteFailed] = useState(false);
  /** Short notice at the bottom: what went wrong and what to do. */
  const [notice, setNotice] = useState<{ id: number; message: string } | null>(null);
  const notify = (message: string) => setNotice({ id: Date.now(), message });

  const searchTerm = searchParams.get('q') ?? '';
  const sortByParam = searchParams.get('sort') ?? 'Recentes';
  const sortBy = BESTIARY_SORT_OPTIONS.includes(
    sortByParam as (typeof BESTIARY_SORT_OPTIONS)[number]
  )
    ? sortByParam
    : 'Recentes';
  const selectedTags = useMemo(() => {
    const raw = searchParams.get('tags');
    return raw ? raw.split(',').filter(Boolean) : [];
  }, [searchParams]);

  const listSearch = searchParams.toString() ? `?${searchParams.toString()}` : '';

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const unsubscribe = creatureService.onAllCreaturesChange(user.id, (allCreatures) => {
      setCreatures(allCreatures);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const fetchCreators = async () => {
      const creatorIds = [
        ...new Set(
          creatures
            .map((c) => c.createdBy)
            .filter((id) => id && !creators[id])
        ),
      ];
      if (creatorIds.length === 0) return;
      const creatorsData = await userService.getByIds(creatorIds);
      setCreators((prev) => ({ ...prev, ...creatorsData }));
    };
    if (creatures.length > 0) fetchCreators();
  }, [creatures, creators]);

  const filteredAndSortedCreatures = creatures
    .filter((creature) => {
      if (creature.isPrivate && creature.createdBy !== user?.id) return false;

      const searchMatch = creature.nome
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const tagMatch =
        selectedTags.length === 0 ||
        (creature.tags && selectedTags.every((tag) => creature.tags.includes(tag)));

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
          return b.upvotes - b.downvotes - (a.upvotes - a.downvotes);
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
    setDeleteFailed(false);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!creatureToDelete) return;
    try {
      await creatureService.remove(creatureToDelete.id!);
      setIsDeleteModalOpen(false);
      setCreatureToDelete(null);
    } catch (error) {
      console.error('Failed to delete creature:', error);
      setDeleteFailed(true);
    }
  };

  const handleTagToggle = (tag: string) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    updateParams({ tags: next.length ? next.join(',') : null });
  };

  return (
    <div className={bestiaryPageClass}>
      <Header />
      <main className="content-safe pb-12">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <BestiaryToolbar
            searchTerm={searchTerm}
            sortBy={sortBy}
            selectedTags={selectedTags}
            listSearch={listSearch}
            onSearchChange={(value) => updateParams({ q: value || null })}
            onSortChange={(value) =>
              updateParams({ sort: value === 'Recentes' ? null : value })
            }
            onTagToggle={handleTagToggle}
          />

          <section>
            {loading ? (
              <p className="inter py-16 text-center text-gray-400">Carregando criaturas...</p>
            ) : filteredAndSortedCreatures.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredAndSortedCreatures.map((creature) => (
                  <CreatureCard
                    key={creature.id}
                    creature={creature}
                    userId={user?.id}
                    creatorName={creators[creature.createdBy]?.displayName || 'Desconhecido'}
                    listSearch={listSearch}
                    onDelete={() => handleDeleteRequest(creature)}
                    onError={notify}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-10 text-center shadow-xl">
                <p className="inter text-gray-400">
                  Nenhuma criatura encontrada. Ajuste filtros ou crie a sua.
                </p>
              </div>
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
          <p className="inter text-gray-300">
            Tem certeza que quer deletar{' '}
            <strong className="text-soft-white">{creatureToDelete?.nome}</strong>? Ação
            irreversível.
          </p>
          {deleteFailed ? (
            <p role="alert" className="inter text-sm text-red-300">
              Não deu para deletar a criatura. Confira a conexão e tente de novo.
            </p>
          ) : null}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className={bestiarySecondaryBtnClass}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              className="inter inline-flex items-center rounded-lg border border-red-500/40 bg-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/30"
            >
              Sim, Deletar
            </button>
          </div>
        </div>
      </Modal>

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
