import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiChevronLeft, FiMessageSquare, FiSettings } from 'react-icons/fi';
import type { Campaign } from '../../types';

type CampaignHeaderProps = {
  campaign: Campaign;
  isOwner: boolean;
  onToggleChat: () => void;
  onToggleDrawer: () => void;
  /** Desktop: which side panel is showing, so its button reads as pressed. */
  activePanel?: 'chat' | 'particles' | null;
  /** Desktop: the always-available Rolar button, first among the actions. */
  rollAction?: ReactNode;
  /** Messages from others that arrived while the chat was closed (desktop). */
  unreadChat?: number;
};

const panelButton = (on: boolean) =>
  `inter relative hidden lg:inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
    on
      ? 'border-lilac bg-lilac/15 text-soft-white'
      : 'border-lilac/30 bg-[#1A1625] text-gray-200 hover:border-lilac/70 hover:text-soft-white'
  }`;

/** Fixed top bar of the play screen: back link, title, role and actions. */
export default function CampaignHeader({
  campaign,
  isOwner,
  onToggleChat,
  onToggleDrawer,
  activePanel = null,
  rollAction,
  unreadChat = 0,
}: CampaignHeaderProps) {
  return (
    <nav className="fixed left-0 top-0 z-50 w-full border-b border-lilac/20 bg-[#0D0B14] shadow-2xl">
      <div className="nav-safe mx-auto flex max-w-7xl items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
          <Link
            to="/dashboard"
            className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
            title="Voltar ao Dashboard"
            aria-label="Voltar ao Dashboard"
          >
            <FiChevronLeft size={20} />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="playfair-display truncate text-lg font-bold text-soft-white sm:text-xl">
                {campaign.name}
              </h1>
              <span
                className={`inter shrink-0 rounded-lg border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                  isOwner
                    ? 'border-gold/40 bg-[#1A1625] text-gold'
                    : 'border-lilac/40 bg-[#1A1625] text-lilac'
                }`}
              >
                {isOwner ? 'Mestre' : 'Jogador'}
              </span>
            </div>
            <p className="inter hidden truncate text-xs text-gray-400 sm:block sm:text-sm">
              {campaign.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
          {rollAction}
          <button
            type="button"
            onClick={onToggleChat}
            aria-pressed={activePanel === 'chat'}
            aria-label={
              unreadChat > 0 ? `Chat, ${unreadChat} nova${unreadChat !== 1 ? 's' : ''}` : undefined
            }
            className={panelButton(activePanel === 'chat')}
          >
            <FiMessageSquare size={16} aria-hidden />
            Chat
            {unreadChat > 0 ? (
              <span
                aria-hidden
                className="min-w-[1.25rem] rounded-full bg-lilac px-1.5 text-center text-xs leading-5 text-deep-purple"
              >
                {unreadChat > 9 ? '9+' : unreadChat}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={onToggleDrawer}
            aria-pressed={activePanel === 'particles'}
            className={panelButton(activePanel === 'particles')}
          >
            <FiBookOpen size={16} aria-hidden />
            Partículas
          </button>
          {isOwner ? (
            <Link
              to={`/campaigns/${campaign.id}/manage`}
              aria-label="Gerenciar campanha"
              className="inter inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-lilac/30 bg-[#1A1625] px-2 py-2 text-sm font-semibold text-gray-200 transition-colors hover:border-lilac/70 hover:text-soft-white sm:gap-2 sm:px-3 lg:px-4"
            >
              <FiSettings size={16} />
              <span className="hidden lg:inline">Gerenciar</span>
            </Link>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
