import type { Ride } from '../../api/rides';
import { HRZoneBadge } from '../../components/HRZoneBadge';

function fmtDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function fmtDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

interface RecentRidesListProps {
  rides: Ride[];
}

/**
 * No dividers — the design.md Divider Ban.
 * Use spacing (py-3) and alternating bg to separate rows.
 */
export function RecentRidesList({ rides }: RecentRidesListProps) {
  if (rides.length === 0) {
    return (
      <p className="text-sm text-on-muted italic">No rides yet — log your first ride!</p>
    );
  }

  return (
    <div className="flex flex-col gap-0">
      {rides.map((ride, idx) => (
        <div
          key={ride.id}
          className={[
            'flex items-center justify-between gap-3 px-3 py-3',
            // Background shift instead of divider line
            idx % 2 === 0 ? 'bg-transparent' : 'bg-surface-high/40',
          ].join(' ')}
        >
          {/* Left: date + bike */}
          <div className="min-w-0">
            <p className="text-sm font-medium text-on-surface truncate">
              {ride.bike_name ?? ride.bike_type}
            </p>
            <p className="text-xs text-on-muted">{fmtDate(ride.date)}</p>
          </div>

          {/* Middle: duration + distance */}
          <div className="text-right shrink-0">
            <p className="text-sm font-lexend italic font-semibold text-on-surface">
              {fmtDuration(ride.duration_minutes)}
            </p>
            {ride.distance_miles != null && (
              <p className="text-xs text-on-muted">{ride.distance_miles} mi</p>
            )}
          </div>

          {/* Right: HR zone badge */}
          <div className="shrink-0">
            <HRZoneBadge zone={ride.hr_zone} />
          </div>
        </div>
      ))}
    </div>
  );
}
