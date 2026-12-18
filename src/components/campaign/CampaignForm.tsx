import { type FormEvent, useEffect, useState } from 'react';
import type { Campaign } from '../../types';
import {
  campaignInputClass,
  campaignLabelClass,
  campaignNestedClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  campaignSelectClass,
  campaignTextareaClass,
  campaignTitleClass,
} from './campaignClasses';

export type CampaignFormValues = {
  name: string;
  description: string;
  status: Campaign['status'];
  imgUrl: string;
  isPublic: boolean;
  maxPlayers: number;
  requirements: string;
};

const emptyCampaignForm: CampaignFormValues = {
  name: '',
  description: '',
  status: 'planning',
  imgUrl: '',
  isPublic: false,
  maxPlayers: 4,
  requirements: '',
};

type CampaignFormProps = {
  mode: 'create' | 'edit';
  initialValues?: Partial<CampaignFormValues>;
  submitting?: boolean;
  disabled?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  onSubmit: (values: CampaignFormValues) => void | Promise<void>;
  /** Compact layout for modals (no outer panel chrome) */
  embedded?: boolean;
  /** Told whether the fields differ from `initialValues`, so the page can warn before leaving. */
  onDirtyChange?: (dirty: boolean) => void;
};

export default function CampaignForm({
  mode,
  initialValues,
  submitting = false,
  disabled = false,
  submitLabel,
  onCancel,
  onSubmit,
  embedded = false,
  onDirtyChange,
}: CampaignFormProps) {
  const [values, setValues] = useState<CampaignFormValues>({
    ...emptyCampaignForm,
    ...initialValues,
  });

  useEffect(() => {
    setValues({ ...emptyCampaignForm, ...initialValues });
  }, [
    initialValues?.name,
    initialValues?.description,
    initialValues?.status,
    initialValues?.imgUrl,
    initialValues?.isPublic,
    initialValues?.maxPlayers,
    initialValues?.requirements,
  ]);

  const baseline = { ...emptyCampaignForm, ...initialValues };
  const dirty = (Object.keys(baseline) as (keyof CampaignFormValues)[]).some(
    (key) => baseline[key] !== values[key]
  );
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (disabled || submitting || !values.name.trim()) return;
    await onSubmit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim() || 'Uma nova aventura começa...',
      imgUrl: values.imgUrl.trim(),
      requirements: values.requirements.trim(),
      maxPlayers: Math.max(1, Math.min(20, values.maxPlayers || 4)),
    });
  };

  const body = (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className={campaignNestedClass}>
        <h3 className={`${campaignTitleClass} mb-4 text-base`}>Dados gerais</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="campaign-form-name" className={campaignLabelClass}>
              Nome da campanha
            </label>
            <input
              id="campaign-form-name"
              type="text"
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              className={campaignInputClass}
              placeholder="As Crônicas de Etmos"
              required
              disabled={disabled || submitting}
            />
          </div>

          {mode === 'edit' ? (
            <div>
              <label htmlFor="campaign-form-status" className={campaignLabelClass}>
                Status
              </label>
              <select
                id="campaign-form-status"
                value={values.status}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    status: e.target.value as Campaign['status'],
                  }))
                }
                className={campaignSelectClass}
                disabled={disabled || submitting}
              >
                <option value="planning">Planejando</option>
                <option value="active">Ativa</option>
                <option value="paused">Pausada</option>
                <option value="completed">Concluída</option>
              </select>
            </div>
          ) : null}

          <div>
            <label htmlFor="campaign-form-img" className={campaignLabelClass}>
              URL do banner (opcional)
            </label>
            <input
              id="campaign-form-img"
              type="url"
              value={values.imgUrl}
              onChange={(e) => setValues((v) => ({ ...v, imgUrl: e.target.value }))}
              className={campaignInputClass}
              placeholder="https://…"
              disabled={disabled || submitting}
            />
          </div>
        </div>
      </div>

      <div className={campaignNestedClass}>
        <h3 className={`${campaignTitleClass} mb-4 text-base`}>Sinopse</h3>
        <label htmlFor="campaign-form-desc" className={campaignLabelClass}>
          O que os jogadores leem na mesa e no mural
        </label>
        <textarea
          id="campaign-form-desc"
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
          rows={4}
          className={campaignTextareaClass}
          placeholder="Uma breve sinopse da sua aventura..."
          disabled={disabled || submitting}
        />
      </div>

      <div className={campaignNestedClass}>
        <h3 className={`${campaignTitleClass} mb-4 text-base`}>Regras da mesa / mural</h3>
        <div className="space-y-4">
          <label className="inter flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-lilac/20 bg-[#0D0B14] px-3 py-3">
            <span>
              <span className="block text-sm font-semibold text-soft-white">Campanha pública</span>
              <span className="text-xs text-gray-400">Aparece no mural e aceita solicitações</span>
            </span>
            <input
              type="checkbox"
              checked={values.isPublic}
              onChange={(e) => setValues((v) => ({ ...v, isPublic: e.target.checked }))}
              className="h-4 w-4 rounded border-lilac/40 bg-[#0D0B14] text-gold focus:ring-gold"
              disabled={disabled || submitting}
            />
          </label>

          <div>
            <label htmlFor="campaign-form-max" className={campaignLabelClass}>
              Máximo de jogadores
            </label>
            <input
              id="campaign-form-max"
              type="number"
              min={1}
              max={20}
              value={values.maxPlayers}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  maxPlayers: parseInt(e.target.value, 10) || 4,
                }))
              }
              className={campaignInputClass}
              disabled={disabled || submitting}
            />
          </div>

          <div>
            <label htmlFor="campaign-form-req" className={campaignLabelClass}>
              Requisitos
            </label>
            <textarea
              id="campaign-form-req"
              value={values.requirements}
              onChange={(e) => setValues((v) => ({ ...v, requirements: e.target.value }))}
              rows={3}
              className={campaignTextareaClass}
              placeholder="Ex: Nível 1–3, sessões semanais, microfone..."
              disabled={disabled || submitting}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {mode === 'edit' && dirty && !submitting ? (
          <p
            role="status"
            className="inter order-last text-sm text-gold sm:order-first sm:mr-auto sm:self-center"
          >
            Alterações não salvas
          </p>
        ) : null}
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className={campaignSecondaryBtnClass}
            disabled={submitting}
          >
            Cancelar
          </button>
        ) : null}
        <button
          type="submit"
          className={campaignPrimaryBtnClass}
          disabled={disabled || submitting || !values.name.trim()}
        >
          {submitting
            ? 'Salvando...'
            : submitLabel || (mode === 'edit' ? 'Salvar alterações' : 'Criar campanha')}
        </button>
      </div>
    </form>
  );

  if (embedded) return body;

  return (
    <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-5 shadow-xl sm:p-6">
      {body}
    </div>
  );
}
