import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { creatureService } from '../services/firestore';
import { tagSuggestions } from '../types';
import {
  CreatureForm,
  emptyCreatureForm,
  getBestiaryListPath,
  bestiaryPageClass,
  type BestiaryLocationState,
  type CreatureFormValues,
} from '../components/bestiary';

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

  useEffect(() => {
    if (!isEditMode || !id) return;

    setIsLoading(true);
    creatureService.getById(id).then((creatureData) => {
      if (!creatureData) {
        alert('Criatura não encontrada.');
        navigate(listPath);
        return;
      }
      if (creatureData.createdBy !== user?.id) {
        alert('Você não tem permissão para editar esta criatura.');
        navigate(listPath);
        return;
      }

      const predefined = creatureData.tags.filter((tag) =>
        tagSuggestions.includes(tag)
      );
      const custom = creatureData.tags.filter(
        (tag) => !tagSuggestions.includes(tag)
      );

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
    });
  }, [id, isEditMode, navigate, user?.id, listPath]);

  const handleSubmit = async (values: CreatureFormValues, customTags: string) => {
    if (!user) {
      alert('Você precisa estar logado para salvar uma criatura.');
      return;
    }

    setIsSubmitting(true);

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
      alert('Erro ao salvar criatura. Tente novamente.');
      setIsSubmitting(false);
    }
  };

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
      onSubmit={handleSubmit}
    />
  );
}
