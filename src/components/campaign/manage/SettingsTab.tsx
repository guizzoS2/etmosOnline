import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import type { Campaign } from '../../../types';
import CampaignForm, { type CampaignFormValues } from '../CampaignForm';
import { campaignPanelClass, campaignTitleClass } from '../campaignClasses';

type SettingsTabProps = {
  campaign: Campaign;
  onSave: (values: CampaignFormValues) => Promise<void>;
  onDelete: () => void;
};

/** Campaign settings form and the danger zone. */
export default function SettingsTab({ campaign, onSave, onDelete }: SettingsTabProps) {
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (values: CampaignFormValues) => {
    try {
      setSaving(true);
      await onSave(values);
      alert('Campanha atualizada com sucesso!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-4`}>Configurações Gerais</h2>
        <CampaignForm
          mode="edit"
          embedded
          submitting={saving}
          initialValues={{
            name: campaign.name,
            description: campaign.description,
            status: campaign.status,
            imgUrl: campaign.imgUrl || '',
            isPublic: campaign.isPublic ?? false,
            maxPlayers: campaign.maxPlayers ?? 4,
            requirements: campaign.requirements || '',
          }}
          onSubmit={handleSubmit}
        />
      </section>

      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-2`}>Zona de Perigo</h2>
        <p className="inter mb-4 text-sm text-gray-400">
          Ações aqui não podem ser desfeitas. Tenha certeza do que está fazendo.
        </p>
        <button
          type="button"
          onClick={onDelete}
          className="inter flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-[#1A1625] px-4 py-3 font-bold text-red-400 transition-colors hover:border-red-400 hover:bg-red-950/30 hover:text-red-300"
        >
          <FiTrash2 /> Deletar Campanha
        </button>
      </section>
    </div>
  );
}
