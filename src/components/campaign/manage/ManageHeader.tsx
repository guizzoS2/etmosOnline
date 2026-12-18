import { Link, useNavigate } from 'react-router-dom';
import { FiChevronLeft } from 'react-icons/fi';
import {
  MANAGE_TABS,
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
  campaignTabActiveClass,
  campaignTabIdleClass,
  type CampaignManageTab,
} from '../campaignClasses';

type ManageHeaderProps = {
  campaignId: string;
  campaignName: string;
  status: string;
  activeTab: CampaignManageTab;
  onTabChange: (tab: CampaignManageTab) => void;
  /** Asked before going back to the table; resolves false to stay. */
  confirmLeave?: () => Promise<boolean>;
};

/** Sticky header of the management screen: back link, status and tabs. */
export default function ManageHeader({
  campaignId,
  campaignName,
  status,
  activeTab,
  onTabChange,
  confirmLeave,
}: ManageHeaderProps) {
  const navigate = useNavigate();
  const tableUrl = `/campaigns/${campaignId}`;
  return (
    <header className="sticky top-0 z-50 border-b border-lilac/20 bg-[#0D0B14]">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to={tableUrl}
          onClick={(e) => {
            if (!confirmLeave) return;
            e.preventDefault();
            void confirmLeave().then((leave) => {
              if (leave) navigate(tableUrl);
            });
          }}
          className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
          title="Voltar para a Mesa"
          aria-label="Voltar para a Mesa"
        >
          <FiChevronLeft size={20} aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="playfair-display truncate text-lg font-bold text-gold sm:text-xl">
            Gerenciar Campanha
          </h1>
          <p className="inter truncate text-xs text-gray-400 sm:text-sm">{campaignName}</p>
        </div>
        <span
          className={`inter hidden shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold sm:inline ${STATUS_BADGE_CLASS[status] || STATUS_BADGE_CLASS.planning}`}
        >
          {STATUS_LABEL[status] || status}
        </span>
      </div>

      <nav
        // Wraps instead of scrolling: on a phone every tab stays in sight.
        className="mx-auto flex max-w-7xl flex-wrap gap-1 px-4 pb-3 sm:px-6 lg:px-8"
        aria-label="Abas de gerenciamento"
      >
        {MANAGE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className={activeTab === tab.id ? campaignTabActiveClass : campaignTabIdleClass}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
