import { useEffect, useState, type FormEvent } from 'react';
import { FiLink, FiPlus, FiX } from 'react-icons/fi';
import {
  CampaignForm,
  campaignInputClass,
  campaignLabelClass,
  campaignPrimaryBtnClass,
  campaignSecondaryBtnClass,
  type CampaignFormValues,
} from '../campaign';

type CampaignActionMode = 'create' | 'join';

type CampaignActionModalProps = {
  open: boolean;
  onClose: () => void;
  ownedCount: number;
  campaignLimit: number;
  onCreate: (payload: {
    name: string;
    description: string;
    imgUrl?: string;
    isPublic?: boolean;
    maxPlayers?: number;
    requirements?: string;
  }) => Promise<void>;
  /** Resolves with why the link did not work, or nothing once joined. */
  onJoin: (link: string) => Promise<string | void>;
};

function isValidCampaignLink(value: string): boolean {
  return /\/campaigns\/[^/?#\s]+/.test(value.trim());
}

export default function CampaignActionModal({
  open,
  onClose,
  ownedCount,
  campaignLimit,
  onCreate,
  onJoin,
}: CampaignActionModalProps) {
  const [mode, setMode] = useState<CampaignActionMode>('create');
  const [joinLink, setJoinLink] = useState('');
  const [joinTouched, setJoinTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formKey, setFormKey] = useState(0);

  const atCreateLimit = ownedCount >= campaignLimit;
  const joinValid = isValidCampaignLink(joinLink);
  const showJoinError = joinTouched && joinLink.trim().length > 0 && !joinValid;

  useEffect(() => {
    if (!open) return;
    setMode('create');
    setJoinLink('');
    setJoinTouched(false);
    setSubmitting(false);
    setError('');
    setFormKey((k) => k + 1);
  }, [open]);

  if (!open) return null;

  const handleCreate = async (values: CampaignFormValues) => {
    if (atCreateLimit || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await onCreate({
        name: values.name,
        description: values.description,
        imgUrl: values.imgUrl || undefined,
        isPublic: values.isPublic,
        maxPlayers: values.maxPlayers,
        requirements: values.requirements,
      });
    } catch {
      setError('Não foi possível criar a campanha. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault();
    setJoinTouched(true);
    if (!joinValid || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const problem = await onJoin(joinLink.trim());
      if (problem) setError(problem);
    } catch {
      setError('Não deu para entrar na campanha. Confira a conexão e tente de novo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B14]/90 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="campaign-action-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-lilac/20 bg-[#110E1B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2
              id="campaign-action-title"
              className="playfair-display text-xl font-bold text-gold sm:text-2xl"
            >
              Nova Campanha
            </h2>
            <p className="inter mt-1 text-sm text-gray-300">
              Crie uma mesa ou entre com um link de acesso
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-lilac/30 bg-[#1A1625] p-2 text-gray-300 transition-colors hover:border-gold hover:text-gold"
            aria-label="Fechar"
          >
            <FiX size={18} />
          </button>
        </header>

        <div
          className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-lilac/20 bg-[#0D0B14] p-1"
          role="tablist"
          aria-label="Modo de campanha"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'create'}
            onClick={() => {
              setMode('create');
              setError('');
            }}
            className={`inter inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              mode === 'create'
                ? 'bg-[#1A1625] text-gold shadow-md'
                : 'text-gray-400 hover:text-soft-white'
            }`}
          >
            <FiPlus size={14} aria-hidden />
            Criar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'join'}
            onClick={() => {
              setMode('join');
              setError('');
            }}
            className={`inter inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              mode === 'join'
                ? 'bg-[#1A1625] text-gold shadow-md'
                : 'text-gray-400 hover:text-soft-white'
            }`}
          >
            <FiLink size={14} aria-hidden />
            Entrar
          </button>
        </div>

        {mode === 'create' ? (
          <div className="space-y-4">
            {atCreateLimit ? (
              <p
                className="inter rounded-lg border border-red-500/40 bg-[#1A1625] px-3 py-2 text-sm text-red-300"
                role="status"
              >
                Limite: {ownedCount}/{campaignLimit} como mestre. Entre por link ou remova uma
                campanha.
              </p>
            ) : (
              <p className="inter text-xs text-lilac">
                Cota: {ownedCount}/{campaignLimit} como mestre
              </p>
            )}

            <CampaignForm
              key={formKey}
              mode="create"
              embedded
              disabled={atCreateLimit}
              submitting={submitting}
              onCancel={onClose}
              onSubmit={handleCreate}
            />

            {error ? <p className="inter text-sm text-red-300">{error}</p> : null}
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <p className="inter text-sm text-gray-300">
              Cole o link completo. Entrar por link não consome cota de criação.
            </p>

            <div>
              <label htmlFor="campaign-action-link" className={campaignLabelClass}>
                Link de acesso
              </label>
              <input
                id="campaign-action-link"
                type="url"
                value={joinLink}
                onChange={(e) => setJoinLink(e.target.value)}
                onBlur={() => setJoinTouched(true)}
                placeholder="https://…/campaigns/…"
                aria-invalid={showJoinError}
                className={`${campaignInputClass} ${
                  showJoinError
                    ? 'border-red-500/40 focus:border-red-400 focus:ring-red-400'
                    : joinValid
                      ? 'border-gold/50'
                      : ''
                }`}
                disabled={submitting}
              />
              {showJoinError ? (
                <p className="inter mt-2 text-sm text-red-300" role="alert">
                  Link inválido. Use um URL com{' '}
                  <code className="text-soft-white">/campaigns/…</code>
                </p>
              ) : null}
            </div>

            {error ? (
              <p role="alert" className="inter text-sm text-red-300">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className={campaignSecondaryBtnClass}
                disabled={submitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!joinValid || submitting}
                className={campaignPrimaryBtnClass}
              >
                {submitting ? 'Entrando...' : 'Entrar na Campanha'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
