import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCampaignManage } from '../hooks/useCampaignManage';
import {
  CampaignRequestsPanel,
  campaignPageClass,
  type CampaignManageTab,
} from '../components/campaign';
import ManageHeader from '../components/campaign/manage/ManageHeader';
import OverviewTab from '../components/campaign/manage/OverviewTab';
import PlayersTab from '../components/campaign/manage/PlayersTab';
import CreaturesTab from '../components/campaign/manage/CreaturesTab';
import SettingsTab from '../components/campaign/manage/SettingsTab';
import DeleteCampaignModal from '../components/campaign/manage/DeleteCampaignModal';
import AddCreatureModal from '../components/campaign/manage/AddCreatureModal';
import CreateNpcModal from '../components/campaign/manage/CreateNpcModal';
import AddNpcModal from '../components/campaign/manage/AddNpcModal';
import UndoToast from '../components/UndoToast';
import { useConfirm } from '../hooks/useConfirm';

export default function NewCampaignManage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const manage = useCampaignManage(campaignId, user?.id);
  const { campaign, loading, error } = manage;

  const [activeTab, setActiveTab] = useState<CampaignManageTab>('overview');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreatureModalOpen, setIsCreatureModalOpen] = useState(false);
  const [isCreateNpcModalOpen, setIsCreateNpcModalOpen] = useState(false);
  const [showAddNpcModal, setShowAddNpcModal] = useState(false);
  /** Short notice at the bottom: what went wrong and what to do. */
  const [notice, setNotice] = useState<{ id: number; message: string } | null>(null);
  const notify = (message: string) => setNotice({ id: Date.now(), message });

  // Unsaved edits in Configurações: ask before a tab switch or going back drops them.
  const [settingsDirty, setSettingsDirty] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();
  const confirmDiscard = useCallback(async () => {
    if (!settingsDirty) return true;
    const discard = await confirm({
      title: 'Descartar alterações?',
      description:
        'Você mudou as Configurações e ainda não salvou. Se sair agora, essas mudanças se perdem.',
      confirmLabel: 'Descartar',
      tone: 'danger',
    });
    if (discard) setSettingsDirty(false);
    return discard;
  }, [settingsDirty, confirm]);
  const changeTab = async (tab: CampaignManageTab) => {
    if (tab === activeTab) return;
    if (activeTab === 'settings' && !(await confirmDiscard())) return;
    setActiveTab(tab);
  };
  useEffect(() => {
    if (!settingsDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [settingsDirty]);

  const handleCreateNpc = async (name: string) => {
    try {
      const newNpcId = await manage.createNpc(name);
      setIsCreateNpcModalOpen(false);
      navigate(`/characters/${newNpcId}?redirect=campaign-manage&campaignId=${campaignId}`);
    } catch (err) {
      console.error('Failed to create NPC:', err);
      notify('Não deu para criar o NPC. Confira a conexão e tente de novo.');
    }
  };

  const handleAddNpc = async (characterId: string) => {
    try {
      await manage.addNpc(characterId);
      setShowAddNpcModal(false);
    } catch (err) {
      console.error('Failed to add NPC:', err);
      notify('Não deu para adicionar o NPC. Confira a conexão e tente de novo.');
    }
  };

  const handleAddCreature = async (creatureId: string) => {
    try {
      const added = await manage.addCreature(creatureId);
      if (!added) notify('Essa criatura já está na campanha.');
    } catch (err) {
      console.error('Failed to add creature:', err);
      notify('Não deu para adicionar a criatura. Confira a conexão e tente de novo.');
    }
  };

  const handleDeleteCampaign = async () => {
    try {
      await manage.deleteCampaign();
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to delete campaign:', err);
      setIsDeleteModalOpen(false);
      notify('Não deu para excluir a campanha. Confira a conexão e tente de novo.');
    }
  };

  if (loading) {
    return (
      <div className={`${campaignPageClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-gold" />
          <p className="text-gold">Carregando gerenciamento...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${campaignPageClass} flex items-center justify-center`}>
        <div className="p-4 text-center">
          <p className="mb-4 text-xl text-red-400">{error}</p>
          <Link to="/dashboard" className="text-gold hover:underline">
            Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!campaign || !campaignId || !user || campaign.gmId !== user.id) {
    return <Navigate to={`/campaigns/${campaignId}`} replace />;
  }

  const status = campaign.status || 'planning';

  return (
    <div className={campaignPageClass}>
      <ManageHeader
        campaignId={campaignId}
        campaignName={campaign.name}
        status={status}
        activeTab={activeTab}
        onTabChange={changeTab}
        confirmLeave={confirmDiscard}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <OverviewTab
            campaignId={campaignId}
            description={campaign.description}
            status={status}
          />
        )}

        {activeTab === 'players' && (
          <PlayersTab
            campaignId={campaignId}
            gmId={campaign.gmId}
            // NPCs have their own section below; only players' characters here.
            characters={manage.campaignCharacters.filter(
              (c) => !campaign.npcIds?.includes(c.id!)
            )}
            npcs={manage.npcs}
            users={manage.campaignUsers}
            onRemoveCharacter={manage.removeCharacter}
            onRemoveNpc={manage.removeNpc}
            onRemoveUser={manage.removeUser}
            onAddExistingNpc={() => setShowAddNpcModal(true)}
            onCreateNpc={() => setIsCreateNpcModalOpen(true)}
          />
        )}

        {activeTab === 'creatures' && (
          <CreaturesTab
            campaignId={campaignId}
            creatures={manage.campaignCreatures}
            onAdd={() => setIsCreatureModalOpen(true)}
            onRemove={manage.removeCreature}
          />
        )}

        {activeTab === 'requests' && <CampaignRequestsPanel campaignId={campaignId} />}

        {activeTab === 'settings' && (
          <SettingsTab
            campaign={campaign}
            onSave={manage.saveSettings}
            onDelete={() => setIsDeleteModalOpen(true)}
            onDirtyChange={setSettingsDirty}
          />
        )}
      </main>

      <DeleteCampaignModal
        isOpen={isDeleteModalOpen}
        campaignName={campaign.name}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteCampaign}
      />

      <AddCreatureModal
        isOpen={isCreatureModalOpen}
        myCreatures={manage.myCreatures}
        favoritedCreatures={manage.favoritedCreatures}
        campaignCreatureIds={campaign.creatureIds || []}
        onAdd={handleAddCreature}
        onClose={() => setIsCreatureModalOpen(false)}
      />

      <CreateNpcModal
        isOpen={isCreateNpcModalOpen}
        onClose={() => setIsCreateNpcModalOpen(false)}
        onCreate={handleCreateNpc}
      />

      {showAddNpcModal && (
        <AddNpcModal
          availableCharacters={manage.availableForNpc}
          onAdd={handleAddNpc}
          onCreateNew={() => setIsCreateNpcModalOpen(true)}
          onClose={() => setShowAddNpcModal(false)}
        />
      )}

      {confirmDialog}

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
