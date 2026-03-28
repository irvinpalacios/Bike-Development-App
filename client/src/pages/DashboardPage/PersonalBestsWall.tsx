import type { PersonalBests } from '../../api/dashboard';

/** Format ISO date "YYYY-MM-DD" as "Mar 20, 2026". */
function fmtDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Format minutes as "1h 05m" or "45m". */
function fmtDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

interface BestTileProps {
  icon: string;
  label: string;
  value: string;
  date: string | null;
}

/** Trophy-case tile — surface-low with flat top, rounded bottom.
 *  Brief scale-up on hover for pride/reward feel. */
function BestTile({ icon, label, value, date }: BestTileProps) {
  return (
    <div className={[
      'flex flex-col gap-1 bg-surface-low p-4',
      'rounded-t-none rounded-b-xl',
      'hover:scale-[1.03] hover:shadow-glow-primary',
      'transition-all duration-200 cursor-default',
    ].join(' ')}>
      <span className="text-xl leading-none">{icon}</span>
      <p className="mt-1 font-lexend text-lg font-bold italic text-on-surface">{value}</p>
      <p className="label-panel">{label}</p>
      {date && <p className="text-xs text-on-muted/60 mt-0.5">{fmtDate(date)}</p>}
    </div>
  );
}

interface PersonalBestsWallProps {
  bests: PersonalBests;
}

export function PersonalBestsWall({ bests }: PersonalBestsWallProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      <BestTile
        icon="🛣️"
        label="Longest Ride"
        value={bests.longest_ride_miles ? `${bests.longest_ride_miles.value} mi` : '—'}
        date={bests.longest_ride_miles?.date ?? null}
      />
      <BestTile
        icon="⏱️"
        label="Longest Duration"
        value={
          bests.longest_duration_minutes
            ? fmtDuration(bests.longest_duration_minutes.value)
            : '—'
        }
        date={bests.longest_duration_minutes?.date ?? null}
      />
      <BestTile
        icon="⛰️"
        label="Most Elevation"
        value={bests.highest_elevation_ft ? `${bests.highest_elevation_ft.value} ft` : '—'}
        date={bests.highest_elevation_ft?.date ?? null}
      />
      <BestTile
        icon="🔥"
        label="Most Calories"
        value={bests.most_calories ? `${bests.most_calories.value} kcal` : '—'}
        date={bests.most_calories?.date ?? null}
      />
      <BestTile
        icon="❤️"
        label="Best Aerobic HR"
        value={
          bests.best_aerobic_efficiency
            ? `${bests.best_aerobic_efficiency.value} bpm`
            : '—'
        }
        date={bests.best_aerobic_efficiency?.date ?? null}
      />
    </div>
  );
}
