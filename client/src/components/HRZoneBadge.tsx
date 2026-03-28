/** Color-coded badge showing the HR zone name for a ride.
 *  Colors match the Recharts chart zone palette (dark-theme optimized). */

const ZONE_STYLES: Record<number, string> = {
  1: 'bg-slate-400/15 text-slate-400',
  2: 'bg-emerald-400/15 text-emerald-400',
  3: 'bg-amber-400/15 text-amber-400',
  4: 'bg-orange-400/15 text-orange-400',
  5: 'bg-rose-500/15 text-rose-400',
};

const ZONE_NAMES: Record<number, string> = {
  1: 'Recovery',
  2: 'Aerobic',
  3: 'Tempo',
  4: 'Threshold',
  5: 'VO₂ Max',
};

interface HRZoneBadgeProps {
  zone: number;
}

export function HRZoneBadge({ zone }: HRZoneBadgeProps) {
  const style = ZONE_STYLES[zone] ?? 'bg-slate-400/15 text-slate-400';
  const name = ZONE_NAMES[zone] ?? `Zone ${zone}`;

  return (
    <span
      className={`inline-flex items-center rounded-none px-2 py-0.5 text-xs font-semibold tracking-wide ${style}`}
    >
      Z{zone} {name}
    </span>
  );
}
