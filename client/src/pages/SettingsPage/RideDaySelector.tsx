// ── Day definitions ───────────────────────────────────────────────────────────

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

const DAYS: { key: DayKey; label: string }[] = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
];

// ── Component ─────────────────────────────────────────────────────────────────

interface RideDaySelectorProps {
  selected: DayKey[];
  onChange: (days: DayKey[]) => void;
}

export function RideDaySelector({ selected, onChange }: RideDaySelectorProps) {
  function toggle(key: DayKey) {
    if (selected.includes(key)) {
      onChange(selected.filter((d) => d !== key));
    } else {
      onChange([...selected, key]);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-on-muted">
        Used for push notification reminders on your scheduled days.
      </p>
      <div className="flex gap-1.5 flex-wrap">
        {DAYS.map(({ key, label }) => {
          const active = selected.includes(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className={[
                // Asymmetric speed shape — left sharp, right rounded
                'px-4 py-2 text-sm font-semibold font-jakarta transition-all duration-150 select-none',
                'rounded-l-none rounded-r-xl',
                active
                  // Active: primary gradient, black text (on_primary_fixed)
                  ? 'bg-[linear-gradient(135deg,#FF5D23,#7a2000)] text-black shadow-glow-primary'
                  // Inactive: surface-high, muted text
                  : 'bg-surface-high text-on-muted hover:bg-surface-bright hover:text-on-surface',
              ].join(' ')}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
