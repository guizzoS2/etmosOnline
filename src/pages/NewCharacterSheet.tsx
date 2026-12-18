import { useEffect, useState, type FormEvent } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { useRollVisibility } from '../hooks/useRollVisibility';
import { useAuth } from '../contexts/AuthContext';
import { characterService, campaignService } from '../services/firestore';
import { FiChevronLeft } from 'react-icons/fi';
import { useAutoSave } from '../hooks/useAutoSave';
import { useCharacterSheet } from '../hooks/useCharacterSheet';
import { useSheetDice } from '../hooks/useSheetDice';
import {
  BiographyPanel,
  CharacterAttributes,
  CharacterHeader,
  CharacterSections,
  CreateNameModal,
  DiceResultsDisplay,
  InventoryPanel,
  MagicPanel,
  OverviewPanel,
  SkillsPanel,
  ThresholdModal,
  sheetPageClass,
  sheetPrimaryBtnClass,
  type ResourceKind,
  type SheetTabId,
} from '../components/character-sheet';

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

  const sheet = useCharacterSheet(characterId, campaignIdParam);
  const { character, campaignInfo, loading, error, isNewCharacter } = sheet;
  const dice = useSheetDice(character, campaignInfo, user);

  // One choice per campaign, shared with the roll composer in the campaign chat.
  const isCampaignGM = Boolean(user?.id && campaignInfo?.gmId === user.id);
  const [rollVisibility, setRollVisibility] = useRollVisibility(
    character?.campaignId,
    user?.id,
    isCampaignGM
  );
  const isRollPublic = rollVisibility === 'public';
  const [isCreating, setIsCreating] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState(nameParam || '');
  const [showNameModal, setShowNameModal] = useState(isNewCharacter);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [thresholdType, setThresholdType] = useState<ResourceKind | null>(null);
  const [thresholdModifier, setThresholdModifier] = useState(0);
  const [activeTab, setActiveTab] = useState<SheetTabId>('overview');

  // The route can switch to /characters/new without remounting the page.
  useEffect(() => {
    if (isNewCharacter) setShowNameModal(true);
  }, [isNewCharacter]);

  const {
    status: saveStatus,
    lastSavedAt,
    forceSave,
  } = useAutoSave({
    characterId: character?.id || null,
    character,
    isOwner: user?.id === character?.userId,
  });

  const handleCreateCharacter = async (name: string) => {
    if (!user || !name.trim()) return;

    try {
      setIsCreating(true);
      sheet.setLoading(true);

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
      sheet.setError('Erro ao criar personagem');
      sheet.setLoading(false);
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
    if (!tempName.trim()) return;
    sheet.rename(tempName.trim());
    setIsEditingName(false);
  };

  const handleNameCancel = () => {
    setIsEditingName(false);
    setTempName('');
  };

  const openThresholdModal = (kind: ResourceKind) => {
    if (!character) return;
    setThresholdModifier(
      (kind === 'ferimentos' ? character.ferimentos.modifier : character.fadiga.modifier) || 0
    );
    setThresholdType(kind);
  };

  const applyThresholdModifier = () => {
    if (thresholdType) sheet.setThresholdModifier(thresholdType, thresholdModifier);
    setThresholdType(null);
  };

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
          <p className="inter mt-3 text-gray-300">{error || 'Personagem não encontrado'}</p>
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
            saveStatus={saveStatus}
            lastSavedAt={lastSavedAt}
            onTempNameChange={setTempName}
            onNameEdit={handleNameEdit}
            onNameSave={handleNameSave}
            onNameCancel={handleNameCancel}
            onForceSave={forceSave}
            onIncrementResource={sheet.incrementResource}
            onDecrementResource={sheet.decrementResource}
            onOpenThreshold={openThresholdModal}
          />

          <CharacterAttributes
            alma={character.atributos.alma}
            corpo={character.atributos.corpo}
            mente={character.atributos.mente}
            isOwner={isOwner}
            onChange={sheet.setAttribute}
            onRoll={(value, name) => dice.rollAttribute(value, name, isRollPublic)}
            rollVisibility={
              character.campaignId
                ? {
                    isPublic: isRollPublic,
                    privateLabel: isCampaignGM ? 'Secreta' : 'Só o Mestre',
                    onToggle: () => setRollVisibility(isRollPublic ? 'private' : 'public'),
                  }
                : undefined
            }
          />

          <CharacterSections activeTab={activeTab} onTabChange={setActiveTab}>
            {activeTab === 'overview' ? (
              <OverviewPanel
                character={character}
                isOwner={isOwner}
                isRollPublic={isRollPublic}
                onInfoChange={sheet.setInfo}
                onForceSave={forceSave}
                onCustomRoll={dice.recordCustomRoll}
                onGrowthChange={sheet.setGrowth}
              />
            ) : null}

            {activeTab === 'skills' ? (
              <SkillsPanel
                habilidades={character.habilidades}
                isOwner={isOwner}
                onChange={sheet.setSkill}
                onBlur={forceSave}
              />
            ) : null}

            {activeTab === 'inventory' ? (
              <InventoryPanel
                inventario={character.habilidades.inventario}
                isOwner={isOwner}
                onChange={(v) => sheet.setSkill('inventario', v)}
                onBlur={forceSave}
              />
            ) : null}

            {activeTab === 'magic' ? (
              <MagicPanel
                selectedCards={character.selectedCards}
                characterLevel={character.nivel}
                isOwner={isOwner}
                onToggle={sheet.toggleCard}
              />
            ) : null}

            {activeTab === 'biography' ? (
              <BiographyPanel
                conceito={character.conceito}
                isOwner={isOwner}
                onChange={sheet.setConcept}
                onBlur={forceSave}
              />
            ) : null}
          </CharacterSections>
        </div>
      </main>

      <DiceResultsDisplay results={dice.results} onClear={dice.clear} />

      {thresholdType ? (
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
          onClose={() => setThresholdType(null)}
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
