import { useState, useEffect, type FormEvent } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService, chatService } from '../services/firestore';
import type { Character, Campaign } from '../types';
import { FiChevronLeft } from 'react-icons/fi';
import Modal from '../components/Modal';
import { useAutoSave } from '../hooks/useAutoSave';
import { magicCardsData } from '../lib/magicCardsData';
import {
  BiographyPanel,
  CharacterAttributes,
  CharacterHeader,
  CharacterSections,
  DiceResultsDisplay,
  InventoryPanel,
  MagicPanel,
  OverviewPanel,
  SkillsPanel,
  ThresholdModal,
  calculateMaxEstresse,
  calculateMaxFerimentos,
  sheetInputClass,
  sheetPageClass,
  sheetPrimaryBtnClass,
  sheetSecondaryBtnClass,
  type DiceResult,
  type SheetTabId,
} from '../components/character-sheet';
import { authLabelClass } from '../components/auth/AuthLayout';

export default function NewCharacterSheet() {
  const { characterId } = useParams<{ characterId: string }>();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const campaignIdParam = searchParams.get('campaignId');
  const addAsNpcParam = searchParams.get('addAsNpc');
  const nameParam = searchParams.get('name');
  const returnToParam = searchParams.get('returnTo');

  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRollPublic, setIsRollPublic] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState(nameParam || '');
  const [showNameModal, setShowNameModal] = useState(false);
  const [diceResults, setDiceResults] = useState<DiceResult[]>([]);
  const [campaignInfo, setCampaignInfo] = useState<Campaign | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [thresholdType, setThresholdType] = useState<'ferimentos' | 'estresse'>('ferimentos');
  const [thresholdModifier, setThresholdModifier] = useState(0);
  const [activeTab, setActiveTab] = useState<SheetTabId>('overview');

  const isNewCharacter = characterId === 'new';

  const { isSaving, isSuccess, error: autoSaveError, forceSave } = useAutoSave({
    characterId: character?.id || null,
    character,
    isOwner: user?.id === character?.userId,
  });

  useEffect(() => {
    if (isNewCharacter) {
      setShowNameModal(true);
      setLoading(false);
      return;
    }

    if (!characterId) {
      setError('ID do personagem não encontrado.');
      setLoading(false);
      return;
    }

    const unsubscribe = characterService.onCharacterChange(
      characterId,
      (char: Character | null) => {
        if (char) {
          setCharacter(char);
          const effectiveCampaignId = char.campaignId || campaignIdParam;
          if (effectiveCampaignId) {
            campaignService.getById(effectiveCampaignId).then((campaign) => {
              setCampaignInfo(campaign);
            });
          } else {
            setCampaignInfo(null);
          }
        } else {
          setError('Personagem não encontrado.');
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [characterId, isNewCharacter, campaignIdParam]);

  const handleCreateCharacter = async (name: string) => {
    if (!user || !name.trim()) return;

    try {
      setIsCreating(true);
      setLoading(true);

      const newCharacterId = await characterService.createDefault(user.id, name.trim());

      if (addAsNpcParam === 'true' && campaignIdParam) {
        await characterService.update(newCharacterId, { campaignId: '' });
        const campaign = await campaignService.getById(campaignIdParam);
        if (campaign) {
          const updatedNpcIds = [...(campaign.npcIds || []), newCharacterId];
          await campaignService.update(campaignIdParam, { npcIds: updatedNpcIds });
        }
      } else if (campaignIdParam) {
        await characterService.update(newCharacterId, { campaignId: campaignIdParam });
      }

      navigate(`/characters/${newCharacterId}${location.search}`, { replace: true });
    } catch (err) {
      console.error('Error creating character:', err);
      setError('Erro ao criar personagem');
      setLoading(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleNameSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (newCharacterName.trim()) {
      setShowNameModal(false);
      handleCreateCharacter(newCharacterName.trim());
    }
  };

  const handleNameEdit = () => {
    if (!character) return;
    setTempName(character.nome);
    setIsEditingName(true);
  };

  const handleNameSave = () => {
    if (!character || !tempName.trim()) return;
    setCharacter((prev) => (prev ? { ...prev, nome: tempName.trim() } : null));
    setIsEditingName(false);
  };

  const handleNameCancel = () => {
    setIsEditingName(false);
    setTempName('');
  };

  const sendDiceToCampaign = async (
    attributeName: string,
    dice1: number,
    dice2: number,
    bonus: number,
    total: number,
    isPublic: boolean,
    message: string
  ) => {
    if (!campaignInfo || !character || !user) return;

    try {
      let rollerDisplayName = user.displayName || 'Jogador';
      if (user.id === campaignInfo.gmId) {
        rollerDisplayName = 'GM';
      }
      const characterName = character.nome || 'Personagem';
      const formattedAuthor = `${characterName} (${rollerDisplayName})`;

      const messageData: {
        userId: string;
        userName: string;
        message: string;
        type: 'dice' | 'private-dice';
        diceResult: {
          dice1: number;
          dice2: number;
          bonus: number;
          total: number;
          attribute: string;
        };
        isPrivate: boolean;
        targetUserId?: string;
      } = {
        userId: user.id,
        userName: formattedAuthor,
        message,
        type: isPublic ? 'dice' : 'private-dice',
        diceResult: {
          dice1,
          dice2,
          bonus,
          total,
          attribute: attributeName,
        },
        isPrivate: !isPublic,
      };

      if (!isPublic) {
        messageData.targetUserId = campaignInfo.gmId;
      }

      await chatService.sendMessage(campaignInfo.id!, messageData as never);
    } catch (err) {
      console.error('Error sending dice roll to campaign chat:', err);
    }
  };

  const handleAttributeRoll = async (attributeValue: number, attributeName: string) => {
    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2 + attributeValue;

    setDiceResults((prev) => [
      {
        id: Date.now(),
        attribute: attributeName,
        dice1,
        dice2,
        attributeValue,
        total,
        timestamp: new Date(),
      },
      ...prev.slice(0, 4),
    ]);

    await sendDiceToCampaign(
      attributeName,
      dice1,
      dice2,
      attributeValue,
      total,
      isRollPublic,
      `rolou ${attributeName}`
    );
  };

  const handleCustomRoll = async (
    dice1: number,
    dice2: number,
    modifier: number,
    total: number,
    isPublic: boolean
  ) => {
    const attributeName = `Rolagem Customizada (2d6+${modifier})`;

    setDiceResults((prev) => [
      {
        id: Date.now(),
        attribute: attributeName,
        dice1,
        dice2,
        attributeValue: modifier,
        total,
        timestamp: new Date(),
      },
      ...prev.slice(0, 4),
    ]);

    await sendDiceToCampaign(
      attributeName,
      dice1,
      dice2,
      modifier,
      total,
      isPublic,
      'rolou dados customizados'
    );
  };

  const handleAttributeChange = (attr: 'alma' | 'corpo' | 'mente', value: number) => {
    setCharacter((prev) =>
      prev ? { ...prev, atributos: { ...prev.atributos, [attr]: value } } : null
    );
  };

  const handleInfoChange = (
    field: 'anoEscolar' | 'nivel' | 'idade' | 'dadosEmpenho',
    value: number | string
  ) => {
    if (field === 'nivel' && typeof value === 'number') {
      setCharacter((prev) => {
        if (!prev) return null;

        const newLevel = value;
        const oldLevel = prev.nivel;
        let newSelectedCards = [...prev.selectedCards];

        const availableComplements = magicCardsData.complementos
          .filter((card) => !card.requiredLevel || card.requiredLevel <= newLevel)
          .map((card) => card.id);

        const oldAvailableComplements = magicCardsData.complementos
          .filter((card) => !card.requiredLevel || card.requiredLevel <= oldLevel)
          .map((card) => card.id);

        if (newLevel > oldLevel) {
          const newComplements = availableComplements.filter(
            (id) => !oldAvailableComplements.includes(id)
          );
          newSelectedCards = [...newSelectedCards, ...newComplements];
        } else if (newLevel < oldLevel) {
          newSelectedCards = newSelectedCards.filter((cardId) => {
            const card = magicCardsData.complementos.find((c) => c.id === cardId);
            return !card || !card.requiredLevel || card.requiredLevel <= newLevel;
          });
        }

        return {
          ...prev,
          [field]: value,
          selectedCards: newSelectedCards,
        };
      });
    } else {
      setCharacter((prev) => (prev ? { ...prev, [field]: value } : null));
    }
  };

  const handleConceptChange = (field: keyof Character['conceito'], value: string) => {
    setCharacter((prev) =>
      prev ? { ...prev, conceito: { ...prev.conceito, [field]: value } } : null
    );
  };

  const handleHabilidadesChange = (
    field: keyof Character['habilidades'],
    value: string
  ) => {
    setCharacter((prev) =>
      prev ? { ...prev, habilidades: { ...prev.habilidades, [field]: value } } : null
    );
  };

  const handleCardToggle = (cardId: string) => {
    setCharacter((prev) => {
      if (!prev) return null;
      const newSelectedCards = prev.selectedCards.includes(cardId)
        ? prev.selectedCards.filter((id) => id !== cardId)
        : [...prev.selectedCards, cardId];
      return { ...prev, selectedCards: newSelectedCards };
    });
  };

  const handleGrowthChange = (
    track: 'fisico' | 'mental' | 'emocional',
    value: number
  ) => {
    setCharacter((prev) =>
      prev
        ? {
            ...prev,
            marcosCrescimento: {
              ...prev.marcosCrescimento,
              [track]: Array(5)
                .fill(false)
                .map((_, i) => i < value),
            },
          }
        : null
    );
  };

  const incrementValue = (type: 'estresse' | 'ferimentos') => {
    setCharacter((prev) => {
      if (!prev) return null;
      const currentField = type === 'estresse' ? 'fadiga' : 'ferimentos';
      const current = prev[currentField].current;
      const max = prev[currentField].max;

      if (type === 'ferimentos' && current >= max + 4) return prev;

      return {
        ...prev,
        [currentField]: {
          ...prev[currentField],
          current: current + 1,
        },
      };
    });
  };

  const decrementValue = (type: 'estresse' | 'ferimentos') => {
    setCharacter((prev) => {
      if (!prev) return null;
      const currentField = type === 'estresse' ? 'fadiga' : 'ferimentos';

      return {
        ...prev,
        [currentField]: {
          ...prev[currentField],
          current: Math.max(0, prev[currentField].current - 1),
        },
      };
    });
  };

  const openThresholdModal = (type: 'ferimentos' | 'estresse') => {
    if (!character) return;
    setThresholdType(type);
    setThresholdModifier(
      type === 'ferimentos'
        ? character.ferimentos.modifier || 0
        : character.fadiga.modifier || 0
    );
    setShowThresholdModal(true);
  };

  const applyThresholdModifier = () => {
    setCharacter((prev) => {
      if (!prev) return null;
      const field = thresholdType === 'ferimentos' ? 'ferimentos' : 'fadiga';
      const baseMax =
        thresholdType === 'ferimentos'
          ? calculateMaxFerimentos(prev.atributos.corpo, thresholdModifier)
          : calculateMaxEstresse(prev.atributos.alma, thresholdModifier);

      return {
        ...prev,
        [field]: {
          ...prev[field],
          max: baseMax,
          modifier: thresholdModifier,
          current: prev[field].current,
        },
      };
    });
    setShowThresholdModal(false);
  };

  useEffect(() => {
    if (!character?.atributos) return;

    const newMaxFerimentos = calculateMaxFerimentos(
      character.atributos.corpo,
      character.ferimentos.modifier || 0
    );
    const newMaxEstresse = calculateMaxEstresse(
      character.atributos.alma,
      character.fadiga.modifier || 0
    );

    setCharacter((prev) => {
      if (!prev) return null;
      if (
        prev.ferimentos.max === newMaxFerimentos &&
        prev.fadiga.max === newMaxEstresse
      ) {
        return prev;
      }
      return {
        ...prev,
        ferimentos: { ...prev.ferimentos, max: newMaxFerimentos },
        fadiga: { ...prev.fadiga, max: newMaxEstresse },
      };
    });
  }, [
    character?.atributos.corpo,
    character?.atributos.alma,
    character?.ferimentos.modifier,
    character?.fadiga.modifier,
  ]);

  useEffect(() => {
    if (!character?.nivel) return;

    const availableComplements = magicCardsData.complementos
      .filter((card) => !card.requiredLevel || card.requiredLevel <= character.nivel)
      .map((card) => card.id);

    const missingComplements = availableComplements.filter(
      (id) => !character.selectedCards.includes(id)
    );

    const invalidComplements = character.selectedCards.filter((cardId) => {
      const card = magicCardsData.complementos.find((c) => c.id === cardId);
      return card && card.requiredLevel && card.requiredLevel > character.nivel;
    });

    if (missingComplements.length === 0 && invalidComplements.length === 0) return;

    setCharacter((prev) => {
      if (!prev) return null;
      let newSelectedCards = [...prev.selectedCards, ...missingComplements];
      newSelectedCards = newSelectedCards.filter(
        (cardId) => !invalidComplements.includes(cardId)
      );
      return { ...prev, selectedCards: newSelectedCards };
    });
  }, [character?.nivel]);

  const getBackLink = () => {
    if (redirectParam === 'campaign-manage' && campaignIdParam) {
      return `/campaigns/${campaignIdParam}/manage`;
    }
    if (returnToParam === 'campaign' && campaignInfo?.id) {
      return `/campaigns/${campaignInfo.id}`;
    }
    if (campaignInfo?.id) {
      return `/campaigns/${campaignInfo.id}`;
    }
    return '/dashboard';
  };

  const saveStatus =
    isSaving ? 'saving' : isSuccess ? 'success' : autoSaveError ? 'error' : 'idle';

  if (loading) {
    return (
      <div className={`${sheetPageClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-2 border-lilac/30 border-t-gold" />
          <p className="inter text-lg text-gray-300">
            {isCreating ? 'Criando personagem...' : 'Carregando personagem...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || (!character && !isNewCharacter)) {
    return (
      <div className={`${sheetPageClass} flex items-center justify-center px-4`}>
        <div className="w-full max-w-md rounded-2xl border border-gold/20 bg-[#110E1B] p-8 text-center shadow-2xl">
          <h1 className="playfair-display text-2xl font-bold text-red-300">Erro</h1>
          <p className="inter mt-3 text-gray-300">
            {error || 'Personagem não encontrado'}
          </p>
          <Link to="/dashboard" className={`${sheetPrimaryBtnClass} mt-6`}>
            <FiChevronLeft /> Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (isNewCharacter && !character) {
    return (
      <>
        <div className={`${sheetPageClass} flex items-center justify-center`}>
          <div className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-2 border-lilac/30 border-t-gold" />
            <p className="inter text-lg text-gray-300">Preparando criação de personagem...</p>
          </div>
        </div>
        <CreateNameModal
          isOpen={showNameModal}
          name={newCharacterName}
          isCreating={isCreating}
          onNameChange={setNewCharacterName}
          onSubmit={handleNameSubmit}
          onClose={() => setShowNameModal(false)}
        />
      </>
    );
  }

  if (!character) {
    throw new Error('Character should not be null at this point');
  }

  const isOwner = user?.id === character.userId;

  return (
    <div className={sheetPageClass}>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="space-y-6">
          <CharacterHeader
            character={character}
            backLink={getBackLink()}
            isOwner={isOwner}
            isEditingName={isEditingName}
            tempName={tempName}
            isRollPublic={isRollPublic}
            saveStatus={saveStatus}
            onTempNameChange={setTempName}
            onNameEdit={handleNameEdit}
            onNameSave={handleNameSave}
            onNameCancel={handleNameCancel}
            onToggleRollPublic={() => setIsRollPublic((v) => !v)}
            onForceSave={forceSave}
            onIncrementResource={incrementValue}
            onDecrementResource={decrementValue}
            onOpenThreshold={openThresholdModal}
          />

          <CharacterAttributes
            alma={character.atributos.alma}
            corpo={character.atributos.corpo}
            mente={character.atributos.mente}
            isOwner={isOwner}
            onChange={handleAttributeChange}
            onRoll={handleAttributeRoll}
          />

          <CharacterSections activeTab={activeTab} onTabChange={setActiveTab}>
            {activeTab === 'overview' ? (
              <OverviewPanel
                character={character}
                isOwner={isOwner}
                isRollPublic={isRollPublic}
                onInfoChange={handleInfoChange}
                onForceSave={forceSave}
                onCustomRoll={handleCustomRoll}
                onGrowthChange={handleGrowthChange}
              />
            ) : null}

            {activeTab === 'skills' ? (
              <SkillsPanel
                habilidades={character.habilidades}
                isOwner={isOwner}
                onChange={handleHabilidadesChange}
                onBlur={forceSave}
              />
            ) : null}

            {activeTab === 'inventory' ? (
              <InventoryPanel
                inventario={character.habilidades.inventario}
                isOwner={isOwner}
                onChange={(v) => handleHabilidadesChange('inventario', v)}
                onBlur={forceSave}
              />
            ) : null}

            {activeTab === 'magic' ? (
              <MagicPanel
                selectedCards={character.selectedCards}
                characterLevel={character.nivel}
                isOwner={isOwner}
                onToggle={handleCardToggle}
              />
            ) : null}

            {activeTab === 'biography' ? (
              <BiographyPanel
                conceito={character.conceito}
                isOwner={isOwner}
                onChange={handleConceptChange}
                onBlur={forceSave}
              />
            ) : null}
          </CharacterSections>
        </div>
      </main>

      <DiceResultsDisplay
        results={diceResults}
        onClear={() => setDiceResults([])}
        campaignInfo={campaignInfo}
      />

      {showThresholdModal ? (
        <ThresholdModal
          type={thresholdType}
          corpo={character.atributos.corpo}
          alma={character.atributos.alma}
          currentModifier={
            thresholdType === 'ferimentos'
              ? character.ferimentos.modifier || 0
              : character.fadiga.modifier || 0
          }
          thresholdModifier={thresholdModifier}
          onModifierChange={setThresholdModifier}
          onApply={applyThresholdModifier}
          onClose={() => setShowThresholdModal(false)}
        />
      ) : null}

      <CreateNameModal
        isOpen={showNameModal}
        name={newCharacterName}
        isCreating={isCreating}
        onNameChange={setNewCharacterName}
        onSubmit={handleNameSubmit}
        onClose={() => setShowNameModal(false)}
      />
    </div>
  );
}

function CreateNameModal({
  isOpen,
  name,
  isCreating,
  onNameChange,
  onSubmit,
  onClose,
}: {
  isOpen: boolean;
  name: string;
  isCreating: boolean;
  onNameChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Criar Novo Personagem">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="characterName" className={authLabelClass}>
            Nome do Personagem
          </label>
          <input
            id="characterName"
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className={sheetInputClass}
            placeholder="Digite o nome do personagem"
            required
            autoFocus
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className={sheetSecondaryBtnClass}>
            Cancelar
          </button>
          <button type="submit" className={sheetPrimaryBtnClass} disabled={isCreating}>
            {isCreating ? 'Criando...' : 'Criar Personagem'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
