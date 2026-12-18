import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheck, FiCopy } from 'react-icons/fi';
import D6Icon from '../../icons/D6Icon';
import {
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
  campaignInputClass,
  campaignLabelClass,
  campaignNestedClass,
  campaignPanelClass,
  campaignSecondaryBtnClass,
  campaignTitleClass,
} from '../campaignClasses';

type OverviewTabProps = {
  campaignId: string;
  description: string;
  status: string;
};

/** Lore, invite link and the way back to the table, where the GM rolls. */
export default function OverviewTab({
  campaignId,
  description,
  status,
}: OverviewTabProps) {
  const inviteLink = `${window.location.origin}/campaigns/${campaignId}`;

  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  // "Copiado" fades back to the icon after a moment.
  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopyState('copied');
    } catch {
      // No clipboard access (permission, insecure origin): select it for a manual copy.
      inputRef.current?.select();
      setCopyState('failed');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-4`}>Sinopse</h2>
        <div className={campaignNestedClass}>
          <p className="inter whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
            {description || 'Nenhuma descrição definida.'}
          </p>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <span className={campaignLabelClass}>Status</span>
          <span
            className={`inter rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE_CLASS[status] || STATUS_BADGE_CLASS.planning}`}
          >
            {STATUS_LABEL[status] || status}
          </span>
        </div>
      </section>

      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-2`}>Convidar Jogadores</h2>
        <p className="inter mb-4 text-sm text-gray-400">
          Quem abrir este link e estiver logado entra na campanha como jogador. Mande só para quem você quer na mesa.
        </p>
        <div className="flex gap-2">
          <label htmlFor={inputId} className="sr-only">
            Link de convite
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            readOnly
            value={inviteLink}
            onFocus={(e) => e.currentTarget.select()}
            className={`${campaignInputClass} text-gray-400`}
          />
          <button
            type="button"
            onClick={() => void copyInviteLink()}
            className={`${campaignSecondaryBtnClass} min-h-11 shrink-0`}
          >
            {copyState === 'copied' ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
            {copyState === 'copied' ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <p role="status" className="inter mt-2 min-h-5 text-sm text-gray-300">
          {copyState === 'failed'
            ? 'Não deu para copiar aqui. O link está selecionado: use Ctrl+C ou Copiar do seu aparelho.'
            : ''}
        </p>
      </section>

      <section className={`${campaignPanelClass} lg:col-span-2`}>
        <h2 className={`${campaignTitleClass} mb-2`}>Rolagens</h2>
        <p className="inter mb-4 text-sm text-gray-400">
          Role por criaturas, NPCs ou uma rolagem livre com o botão Rolar da mesa. Rolagens
          secretas só aparecem para você.
        </p>
        <Link
          to={`/campaigns/${campaignId}`}
          className="inter inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-deep-purple transition-colors hover:bg-lilac"
        >
          <D6Icon size={18} />
          Rolar na mesa
        </Link>
      </section>
    </div>
  );
}
