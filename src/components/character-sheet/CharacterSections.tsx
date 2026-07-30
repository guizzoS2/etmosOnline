import type { ReactNode } from 'react';
import { SHEET_TABS, type SheetTabId } from './utils';
import { sheetTabActiveClass, sheetTabIdleClass } from './sheetClasses';

type CharacterSectionsProps = {
  activeTab: SheetTabId;
  onTabChange: (tab: SheetTabId) => void;
  children: ReactNode;
};

export default function CharacterSections({
  activeTab,
  onTabChange,
  children,
}: CharacterSectionsProps) {
  return (
    <section className="space-y-4">
      <nav
        className="flex gap-1 overflow-x-auto rounded-xl border border-lilac/20 bg-[#110E1B] p-1.5 shadow-xl [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Seções da ficha"
      >
        {SHEET_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`shrink-0 whitespace-nowrap ${
              activeTab === tab.id ? sheetTabActiveClass : sheetTabIdleClass
            }`}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="rounded-xl border border-lilac/20 bg-[#110E1B] p-4 shadow-xl sm:p-6">
        {children}
      </div>
    </section>
  );
}
