import { useState } from 'react';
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

  const handleCreateNpc = async (name: string) => {
    try {
      const newNpcId = await manage.createNpc(name);
      setIsCreateNpcModalOpen(false);
      navigate(`/characters/${newNpcId}?redirect=campaign-manage&campaignId=${campaignId}`);
    } catch (err) {
      console.error('Failed to create NPC:', err);
      alert('Ocorreu um erro ao criar o NPC.');
    }
  };

  const handleAddNpc = async (characterId: string) => {
    await manage.addNpc(characterId);
    setShowAddNpcModal(false);
  };

  const handleAddCreature = async (creatureId: string) => {
    const added = await manage.addCreature(creatureId);
    if (!added) alert('Esta criatura já foi adicionada.');
  };

  const handleDeleteCampaign = async () => {
    try {
      await manage.deleteCampaign();
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to delete campaign:', err);
      alert('Houve um erro ao deletar a campanha.');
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
        onTabChange={setActiveTab}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <OverviewTab
            campaignId={campaignId}
            description={campaign.description}
            status={status}
            userId={user.id}
            userName={user.displayName || 'Mestre'}
          />
        )}

        {activeTab === 'players' && (
          <PlayersTab
            campaignId={campaignId}
            gmId={campaign.gmId}
            characters={manage.campaignCharacters}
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
    </div>
  );
}
