import { useEffect, useState } from 'react';
import { campaignService, characterService } from '../services/firestore';
import type { Campaign, Character } from '../types';
import {
  calculateMaxEstresse,
  calculateMaxFerimentos,
  resourceField,
  withComplementsForLevel,
  withDerivedMaxima,
  type ResourceKind,
} from '../components/character-sheet';

type GrowthTrack = keyof Character['marcosCrescimento'];

/**
 * A character sheet being edited: live data from Firestore, the campaign it
 * plays in, and the edits the sheet can make. Edits only change local state;
 * useAutoSave writes them.
 */
export function useCharacterSheet(characterId: string | undefined, campaignIdParam: string | null) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [campaignInfo, setCampaignInfo] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isNewCharacter = characterId === 'new';

  useEffect(() => {
    if (isNewCharacter) {
      setLoading(false);
      return;
    }
    if (!characterId) {
      setError('ID do personagem não encontrado.');
      setLoading(false);
      return;
    }

    return characterService.onCharacterChange(characterId, (char) => {
      if (char) {
        setCharacter(char);
        const campaignId = char.campaignId || campaignIdParam;
        if (campaignId) {
          campaignService.getById(campaignId).then(setCampaignInfo);
        } else {
          setCampaignInfo(null);
        }
      } else {
        setError('Personagem não encontrado.');
      }
      setLoading(false);
    }, (err) => {
      // The rules also refuse a sheet that does not exist, so this covers both.
      const denied = (err as { code?: string }).code === 'permission-denied';
      // A refused sheet is an expected page state, not something to log.
      if (!denied) console.error('Error loading character:', err);
      setError(
        denied
          ? 'Personagem não encontrado ou sem acesso.'
          : 'A ficha não carregou. Confira a conexão e tente de novo.'
      );
      setLoading(false);
    });
  }, [characterId, isNewCharacter, campaignIdParam]);

  // Keep the derived values in step with what they depend on.
  useEffect(() => {
    setCharacter((prev) => (prev ? withDerivedMaxima(prev) : prev));
  }, [
    character?.atributos.corpo,
    character?.atributos.alma,
    character?.ferimentos.modifier,
    character?.fadiga.modifier,
  ]);
  useEffect(() => {
    setCharacter((prev) => (prev?.nivel ? withComplementsForLevel(prev) : prev));
  }, [character?.nivel]);

  const edit = (change: (c: Character) => Character) =>
    setCharacter((prev) => (prev ? change(prev) : prev));

  const rename = (name: string) => edit((c) => ({ ...c, nome: name }));

  const setAttribute = (attr: keyof Character['atributos'], value: number) =>
    edit((c) => ({ ...c, atributos: { ...c.atributos, [attr]: value } }));

  const setInfo = (
    field: 'anoEscolar' | 'nivel' | 'idade' | 'dadosEmpenho',
    value: number | string
  ) => edit((c) => ({ ...c, [field]: value }));

  const setConcept = (field: keyof Character['conceito'], value: string) =>
    edit((c) => ({ ...c, conceito: { ...c.conceito, [field]: value } }));

  const setSkill = (field: keyof Character['habilidades'], value: string) =>
    edit((c) => ({ ...c, habilidades: { ...c.habilidades, [field]: value } }));

  const toggleCard = (cardId: string) =>
    edit((c) => ({
      ...c,
      selectedCards: c.selectedCards.includes(cardId)
        ? c.selectedCards.filter((id) => id !== cardId)
        : [...c.selectedCards, cardId],
    }));

  /** Marks the first `value` of the five boxes on a growth track. */
  const setGrowth = (track: GrowthTrack, value: number) =>
    edit((c) => ({
      ...c,
      marcosCrescimento: {
        ...c.marcosCrescimento,
        [track]: Array.from({ length: 5 }, (_, i) => i < value),
      },
    }));

  /** Wounds stop 4 past the maximum (death); stress has no cap. */
  const incrementResource = (kind: ResourceKind) =>
    edit((c) => {
      const field = resourceField(kind);
      const { current, max } = c[field];
      if (kind === 'ferimentos' && current >= max + 4) return c;
      return { ...c, [field]: { ...c[field], current: current + 1 } };
    });

  const decrementResource = (kind: ResourceKind) =>
    edit((c) => {
      const field = resourceField(kind);
      return { ...c, [field]: { ...c[field], current: Math.max(0, c[field].current - 1) } };
    });

  /** Sets the extra wounds or stress a character can take beyond the base maximum. */
  const setThresholdModifier = (kind: ResourceKind, modifier: number) =>
    edit((c) => {
      const field = resourceField(kind);
      const max =
        kind === 'ferimentos'
          ? calculateMaxFerimentos(c.atributos.corpo, modifier)
          : calculateMaxEstresse(c.atributos.alma, modifier);
      return { ...c, [field]: { ...c[field], max, modifier } };
    });

  return {
    character,
    campaignInfo,
    loading,
    setLoading,
    error,
    setError,
    isNewCharacter,
    rename,
    setAttribute,
    setInfo,
    setConcept,
    setSkill,
    toggleCard,
    setGrowth,
    incrementResource,
    decrementResource,
    setThresholdModifier,
  };
}
