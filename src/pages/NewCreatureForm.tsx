import { useState, useEffect, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { creatureService } from '../services/firestore';
import { tagSuggestions } from '../types';
import {
  CreatureForm,
  emptyCreatureForm,
  getBestiaryListPath,
  bestiaryPageClass,
  bestiaryPanelClass,
  bestiaryPrimaryBtnClass,
  bestiarySecondaryBtnClass,
  type BestiaryLocationState,
  type CreatureFormValues,
} from '../components/bestiary';

/** Why the creature to edit could not be opened. */
type LoadProblem = 'not_found' | 'not_owner' | 'failed';

const LOAD_PROBLEMS: Record<LoadProblem, { title: string; detail: string }> = {
  not_found: {
    title: 'Criatura não encontrada',
    detail:
      'Ela pode ter sido apagada, ser privada ou o link está incompleto. Procure-a no bestiário.',
  },
  not_owner: {
    title: 'Só quem criou pode editar',
    detail: 'Esta criatura é de outra pessoa. Você pode abrir a ficha, mas não alterá-la.',
  },
  failed: {
    title: 'Não deu para abrir a criatura',
    detail: 'Confira a conexão e tente de novo.',
  },
};

export default function NewCreatureForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const listPath = getBestiaryListPath(location.state);
  const listSearch =
    (location.state as BestiaryLocationState | null)?.listSearch ?? '';

  const [initialValues, setInitialValues] = useState<CreatureFormValues | null>(
    isEditMode ? null : emptyCreatureForm
  );
  const [initialCustomTags, setInitialCustomTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [loadProblem, setLoadProblem] = useState<LoadProblem | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [submitError, setSubmitError] = useState<ReactNode>(null);

  useEffect(() => {
    if (!isEditMode || !id) return;

    setIsLoading(true);
    setLoadProblem(null);
    creatureService
      .getById(id)
      .then((creatureData) => {
        if (!creatureData) {
          setLoadProblem('not_found');
          setIsLoading(false);
          return;
        }
        if (creatureData.createdBy !== user?.id) {
          setLoadProblem('not_owner');
          setIsLoading(false);
          return;
        }

        const predefined = creatureData.tags.filter((tag) => tagSuggestions.includes(tag));
        const custom = creatureData.tags.filter((tag) => !tagSuggestions.includes(tag));

        setInitialValues({
          nome: creatureData.nome,
          description: creatureData.description,
          comportamento: creatureData.comportamento,
          complexidade: creatureData.complexidade,
          nivel: creatureData.nivel,
          tags: predefined,
          isPrivate: creatureData.isPrivate,
          atributos: { ...creatureData.atributos },
          limite_ferimento: creatureData.limite_ferimento,
          limite_estresse: creatureData.limite_estresse,
          movimentacao: creatureData.movimentacao,
          comunicacao: creatureData.comunicacao,
          aptidoes: creatureData.aptidoes,
          ataques: creatureData.ataques,
          particulas: [...(creatureData.particulas || [])],
        });
        setInitialCustomTags(custom.join(', '));
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load creature:', error);
        // The rules refuse a missing or someone else's private creature alike.
        const code = (error as { code?: string } | null)?.code;
        setLoadProblem(code === 'permission-denied' ? 'not_found' : 'failed');
        setIsLoading(false);
      });
  }, [id, isEditMode, user?.id, loadAttempt]);

  const handleSubmit = async (values: CreatureFormValues, customTags: string) => {
    if (!user) {
      setSubmitError(
        <>
          Sua sessão terminou.{' '}
          <Link to="/login" className="font-semibold text-lilac underline hover:text-gold">
            Entre de novo
          </Link>{' '}
          para salvar.
        </>
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const finalTags = [
      ...values.tags,
      ...customTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    ];

    const creatureDataForSubmit = {
      ...values,
      tags: finalTags,
    };

    try {
      if (isEditMode && id) {
        await creatureService.update(id, creatureDataForSubmit);
        navigate(`/bestiary/${id}`, { state: { listSearch } });
      } else {
        const newCreatureData = {
          ...creatureDataForSubmit,
          createdBy: user.id,
          upvotes: 0,
          downvotes: 0,
          favoritedBy: [],
          upvotedBy: [],
          downvotedBy: [],
        };
        const newCreatureId = await creatureService.create(newCreatureData);
        navigate(`/bestiary/${newCreatureId}`, { state: { listSearch } });
      }
    } catch (error) {
      console.error('Failed to save creature:', error);
      setSubmitError('Não deu para salvar a criatura. Confira a conexão e tente de novo.');
      setIsSubmitting(false);
    }
  };

  if (loadProblem) {
    const problem = LOAD_PROBLEMS[loadProblem];
    return (
      <div className={`${bestiaryPageClass} flex items-center justify-center px-4`}>
        <div role="alert" className={`${bestiaryPanelClass} max-w-md text-center`}>
          <h1 className="playfair-display text-xl font-bold text-gold">{problem.title}</h1>
          <p className="inter mt-2 text-gray-300">{problem.detail}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {loadProblem === 'failed' ? (
              <button
                type="button"
                onClick={() => setLoadAttempt((n) => n + 1)}
                className={bestiaryPrimaryBtnClass}
              >
                Tentar de novo
              </button>
            ) : null}
            {loadProblem === 'not_owner' && id ? (
              <Link
                to={`/bestiary/${id}`}
                state={{ listSearch }}
                className={bestiaryPrimaryBtnClass}
              >
                Ver a ficha
              </Link>
            ) : null}
            <Link
              to={listPath}
              className={
                loadProblem === 'not_found' ? bestiaryPrimaryBtnClass : bestiarySecondaryBtnClass
              }
            >
              Voltar ao Bestiário
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || !initialValues) {
    return (
      <div className={`${bestiaryPageClass} flex items-center justify-center`}>
        <p className="inter text-gray-300">Carregando formulário...</p>
      </div>
    );
  }

  return (
    <CreatureForm
      key={id ?? 'new'}
      mode={isEditMode ? 'edit' : 'create'}
      initialValues={initialValues}
      initialCustomTags={initialCustomTags}
      listPath={listPath}
      isSubmitting={isSubmitting}
      submitError={submitError}
      onSubmit={handleSubmit}
    />
  );
}
