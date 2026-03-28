export type DashboardTab = 'focus' | 'trends' | 'history';

interface DashboardTabsProps {
  activeTab: DashboardTab;
  onChange: (tab: DashboardTab) => void;
}

const TABS: { id: DashboardTab; label: string }[] = [
  { id: 'focus',   label: 'Focus'   },
  { id: 'trends',  label: 'Trends'  },
  { id: 'history', label: 'History' },
];

/**
 * Pill-style segmented tab control.
 * Active tab uses the lime secondary accent on a dark container.
 * Matches the filter-tab pattern from the activity log design.
 */
export function DashboardTabs({ activeTab, onChange }: DashboardTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-surface-low p-1">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={[
            'rounded-full px-5 py-1.5 text-xs font-semibold uppercase tracking-widest transition-all duration-200',
            activeTab === tab.id
              ? 'bg-secondary text-black shadow-glow-secondary'
              : 'text-on-muted hover:text-on-surface',
          ].join(' ')}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
