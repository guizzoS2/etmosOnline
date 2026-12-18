import { FiGrid, FiMessageSquare, FiUsers } from 'react-icons/fi';

export type CampaignTab = 'mesa' | 'chat' | 'personagens';

const TABS: { id: CampaignTab; label: string; Icon: typeof FiGrid }[] = [
  { id: 'mesa', label: 'Mesa', Icon: FiGrid },
  { id: 'chat', label: 'Chat', Icon: FiMessageSquare },
  { id: 'personagens', label: 'Personagens', Icon: FiUsers },
];

type CampaignTabBarProps = {
  active: CampaignTab;
  onChange: (tab: CampaignTab) => void;
  unreadChat: number;
};

/** Phone navigation for the play screen, in thumb reach. */
export default function CampaignTabBar({ active, onChange, unreadChat }: CampaignTabBarProps) {
  return (
    <nav
      aria-label="Seções da mesa"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-lilac/20 bg-[#0D0B14] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-3">
        {TABS.map(({ id, label, Icon }) => {
          const selected = id === active;
          const unread = id === 'chat' && !selected ? unreadChat : 0;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={selected ? 'page' : undefined}
              aria-label={unread > 0 ? `${label}, ${unread} nova${unread !== 1 ? 's' : ''}` : label}
              className={`inter relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-lilac ${
                selected ? 'text-gold' : 'text-gray-400 hover:text-soft-white'
              }`}
            >
              <span
                aria-hidden
                className={`absolute inset-x-6 top-0 h-0.5 rounded-full ${selected ? 'bg-gold' : 'bg-transparent'}`}
              />
              <span className="relative">
                <Icon size={20} aria-hidden />
                {unread > 0 ? (
                  <span
                    aria-hidden
                    className="absolute -right-3 -top-1.5 min-w-[1.125rem] rounded-full bg-gold px-1 text-center text-[11px] leading-[1.125rem] text-deep-purple"
                  >
                    {unread > 9 ? '9+' : unread}
                  </span>
                ) : null}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
