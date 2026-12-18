import { Link } from 'react-router-dom';
import { FiCopy } from 'react-icons/fi';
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

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    alert('Link de convite copiado!');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={campaignPanelClass}>
        <h2 className={`${campaignTitleClass} mb-4`}>Lore da Campanha</h2>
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
          Compartilhe este link para que outros jogadores possam ver a campanha.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            readOnly
            value={inviteLink}
            className={`${campaignInputClass} text-gray-400`}
          />
          <button
            type="button"
            onClick={copyInviteLink}
            className={campaignSecondaryBtnClass}
            title="Copiar link"
          >
            <FiCopy />
          </button>
        </div>
      </section>

      <section className={`${campaignPanelClass} lg:col-span-2`}>
        <h2 className={`${campaignTitleClass} mb-2`}>Rolagens</h2>
        <p className="inter mb-4 text-sm text-gray-400">
          Role por criaturas, NPCs ou uma rolagem livre no rodapé do chat da mesa. Rolagens
          secretas só aparecem para você.
        </p>
        <Link
          to={`/campaigns/${campaignId}`}
          className="inter inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-deep-purple transition-colors hover:bg-lilac"
        >
          <D6Icon size={18} />
          Rolar no chat da mesa
        </Link>
      </section>
    </div>
  );
}
