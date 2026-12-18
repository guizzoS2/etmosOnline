import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import type { Campaign } from '../../../types';
import CampaignForm, { type CampaignFormValues } from '../CampaignForm';
import { campaignPanelClass, campaignTitleClass } from '../campaignClasses';

type SettingsTabProps = {
  campaign: Campaign;
  onSave: (values: CampaignFormValues) => Promise<void>;
  onDelete: () => void;
  /** Whether the form holds edits that are not saved yet. */
  onDirtyChange?: (dirty: boolean) => void;
};

/** Campaign settings form and the danger zone. */
export default function SettingsTab({
  campaign,
  onSave,
  onDelete,
  onDirtyChange,
}: SettingsTabProps) {
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<'saved' | 'failed' | null>(null);

  const handleSubmit = async (values: CampaignFormValues) => {
    setResult(null);
    try {
      setSaving(true);
      await onSave(values);
      setResult('saved');
    } catch (err) {
      console.error('Failed to save campaign:', err);
      setResult('failed');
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
          onDirtyChange={onDirtyChange}
        />
        {result === 'saved' ? (
          <p role="status" className="inter mt-3 text-sm font-semibold text-green-400">
            Alterações salvas.
          </p>
        ) : null}
        {result === 'failed' ? (
          <p role="alert" className="inter mt-3 text-sm text-red-300">
            Não salvou. Confira a conexão e tente de novo; o que você preencheu continua aqui.
          </p>
        ) : null}
      </section>

      <section className={campaignPanelClass}>
        <h2 className="playfair-display mb-2 text-lg font-bold text-red-300 sm:text-xl">
          Zona de perigo
        </h2>
        <p className="inter mb-4 text-sm text-gray-400">
          Ações aqui não podem ser desfeitas. Tenha certeza do que está fazendo.
        </p>
        <button
          type="button"
          onClick={onDelete}
          className="inter flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-[#1A1625] px-4 py-3 font-bold text-red-400 transition-colors hover:border-red-400 hover:bg-red-950/30 hover:text-red-300"
        >
          <FiTrash2 aria-hidden /> Excluir campanha
        </button>
      </section>
    </div>
  );
}
