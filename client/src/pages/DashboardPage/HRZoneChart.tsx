import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { ZoneDistribution } from '../../api/dashboard';

// ── Zone color palette — matches CSS variables and HRZoneBadge ────────────────

const ZONE_COLORS: Record<number, string> = {
  1: '#94a3b8', // slate-400  — Recovery
  2: '#34d399', // emerald-400 — Aerobic Base (hero zone)
  3: '#fbbf24', // amber-400  — Tempo
  4: '#f97316', // orange-400 — Threshold
  5: '#f43f5e', // rose-500   — VO₂ Max
};

// ── Custom dark tooltip ───────────────────────────────────────────────────────

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ZoneDistribution }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;

  function fmtMin(m: number): string {
    if (m < 60) return `${m}m`;
    return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
  }

  return (
    <div className="bg-surface-bright border-ghost px-3 py-2 text-xs">
      <p className="font-semibold text-on-surface mb-1">
        Zone {d.zone} — {d.name}
      </p>
      <p className="text-on-muted">{fmtMin(d.total_minutes)} total</p>
      <p className="text-on-muted">
        {d.ride_count} ride{d.ride_count !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

interface HRZoneChartProps {
  zones: ZoneDistribution[];
}

export function HRZoneChart({ zones }: HRZoneChartProps) {
  const hasData = zones.some((z) => z.total_minutes > 0);

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-36 text-sm text-on-muted">
        Log rides with heart rate data to see zone distribution.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={zones} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        {/* Subtle grid — zinc-800 equivalent */}
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />

        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: '#adaaab', fontFamily: 'Plus Jakarta Sans' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v: number) => `${v}m`}
          tick={{ fontSize: 11, fill: '#adaaab', fontFamily: 'Plus Jakarta Sans' }}
          axisLine={false}
          tickLine={false}
          width={36}
        />

        <Tooltip
          content={<CustomTooltip />}
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
        />

        {/* No border-radius on chart bars — raw industrial feel */}
        <Bar dataKey="total_minutes" radius={[2, 2, 0, 0]}>
          {zones.map((z) => (
            <Cell key={z.zone} fill={ZONE_COLORS[z.zone] ?? '#94a3b8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
