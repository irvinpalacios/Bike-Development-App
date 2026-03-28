import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { getWeightLogs, WeightRange, WeightLog } from '../../api/weight';
import { getUser } from '../../api/user';
import { Spinner } from '../../components/Spinner';

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Compute a linear trend line (least-squares regression) over the provided
 * weight log points. Returns an array parallel to `logs` with the predicted
 * weight at each date.
 */
function computeTrendLine(logs: WeightLog[]): { date: string; trend: number }[] {
  if (logs.length < 2) return [];

  const origin = new Date(logs[0].date + 'T00:00:00').getTime();
  const points = logs.map((l) => ({
    x: (new Date(l.date + 'T00:00:00').getTime() - origin) / 86_400_000,
    y: l.weight_lbs,
    date: l.date,
  }));

  const n = points.length;
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);

  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return [];

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  return points.map((p) => ({
    date: p.date,
    trend: Math.round((slope * p.x + intercept) * 10) / 10,
  }));
}

function shortDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

// ── Dark tooltip ──────────────────────────────────────────────────────────────

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-bright border-ghost px-3 py-2 text-xs">
      <p className="mb-1 font-semibold text-on-surface">{label && shortDate(label)}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.value} lbs</strong>
        </p>
      ))}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

interface WeightChartProps {
  range: WeightRange;
}

export function WeightChart({ range }: WeightChartProps) {
  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ['weight', range],
    queryFn: () => getWeightLogs(range),
  });

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
    retry: false,
  });

  const chartData = useMemo(() => {
    if (!logs || logs.length === 0) return [];

    const trendPoints = computeTrendLine(logs);
    const trendMap = new Map(trendPoints.map((t) => [t.date, t.trend]));

    return logs.map((l) => ({
      date: l.date,
      weight: l.weight_lbs,
      trend: trendMap.get(l.date) ?? null,
      goal: user?.goal_weight ?? null,
    }));
  }, [logs, user]);

  const yDomain = useMemo((): [number, number] => {
    if (!chartData.length) return [100, 250];
    const weights = chartData.map((d) => d.weight);
    const goal = user?.goal_weight;
    const allValues = goal ? [...weights, goal] : weights;
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    return [Math.floor(min - 5), Math.ceil(max + 5)];
  }, [chartData, user]);

  if (logsLoading) {
    return (
      <div className="flex items-center justify-center h-48 gap-2 text-sm text-on-muted">
        <Spinner size="sm" /> Loading chart…
      </div>
    );
  }

  if (!chartData.length) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-on-muted">
        No weight data to chart yet.
      </div>
    );
  }

  const tickInterval = chartData.length > 30 ? Math.floor(chartData.length / 10) : 0;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />

        <XAxis
          dataKey="date"
          tickFormatter={shortDate}
          interval={tickInterval}
          tick={{ fontSize: 11, fill: '#adaaab', fontFamily: 'Plus Jakarta Sans' }}
          axisLine={false}
          tickLine={false}
        />

        <YAxis
          domain={yDomain}
          tickFormatter={(v: number) => `${v}`}
          tick={{ fontSize: 11, fill: '#adaaab', fontFamily: 'Plus Jakarta Sans' }}
          axisLine={false}
          tickLine={false}
          width={40}
          unit=" lbs"
        />

        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="plainline"
          wrapperStyle={{ fontSize: '11px', fontFamily: 'Plus Jakarta Sans', color: '#adaaab' }}
        />

        {/* Actual weight — primary orange */}
        <Line
          type="monotone"
          dataKey="weight"
          name="Weight"
          stroke="#FF5D23"
          strokeWidth={2}
          dot={{ r: 3, fill: '#FF5D23' }}
          activeDot={{ r: 5, fill: '#FF5D23' }}
          connectNulls
        />

        {/* Trend line — muted dashed */}
        <Line
          type="monotone"
          dataKey="trend"
          name="Trend"
          stroke="#adaaab"
          strokeWidth={1.5}
          strokeDasharray="4 3"
          dot={false}
          connectNulls
        />

        {/* Goal weight — secondary (cyber lime) reference */}
        {user?.goal_weight && (
          <ReferenceLine
            y={user.goal_weight}
            stroke="#CCFF00"
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{
              value: `Goal: ${user.goal_weight} lbs`,
              position: 'insideTopRight',
              fontSize: 10,
              fill: '#CCFF00',
              fontFamily: 'Plus Jakarta Sans',
            }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
