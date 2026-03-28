import { useState } from 'react';
import { WeightForm } from './WeightForm';
import { WeightLogList } from './WeightLogList';
import { WeightChart } from './WeightChart';
import type { WeightRange } from '../../api/weight';

const RANGE_TABS: { label: string; value: WeightRange }[] = [
  { label: '7 Days',  value: '7d'  },
  { label: '30 Days', value: '30d' },
  { label: '90 Days', value: '90d' },
  { label: 'All',     value: 'all' },
];

/**
 * Weight Log page — calm, measured aesthetic.
 * Progress over time, not anxiety-inducing.
 */
export function WeightLogPage() {
  const [range, setRange] = useState<WeightRange>('30d');

  return (
    <div className="flex flex-col gap-6 p-5 lg:p-6 xl:h-full xl:overflow-hidden xl:p-7">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="shrink-0 flex flex-col gap-4 border-b border-surface-mid pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="h-px w-6 bg-secondary" />
            <p className="label-panel text-secondary">Body Metrics</p>
          </div>
          <h1 className="font-lexend text-4xl font-bold italic leading-none tracking-tight text-on-surface xl:text-5xl">
            Weight Log
          </h1>
        </div>

        {/* Range pill tabs — right-aligned on xl */}
        <div className="flex items-center gap-1 rounded-full bg-surface-low p-1">
          {RANGE_TABS.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRange(value)}
              className={[
                'rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest transition-all duration-200',
                range === value
                  ? 'bg-secondary text-black shadow-glow-secondary'
                  : 'text-on-muted hover:text-on-surface',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Top row: form + chart — fixed height, never grows ───────────── */}
      <div className="shrink-0 flex flex-col gap-6 xl:flex-row xl:items-start">

        {/* Log form */}
        <div className="w-full shrink-0 xl:w-72">
          <div className="rounded-b-2xl bg-surface-mid p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="h-px w-4 bg-primary" />
              <h2 className="label-panel">Log Weight</h2>
            </div>
            <WeightForm />
          </div>
        </div>

        {/* Chart card */}
        <div className="min-w-0 flex-1 rounded-b-2xl bg-surface-mid p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-px w-4 bg-primary" />
            <h2 className="label-panel">Weight Trend</h2>
          </div>
          <WeightChart range={range} />
        </div>
      </div>

      {/* ── History table — fills remaining vertical space, scrolls internally ── */}
      <div className="flex min-h-0 flex-1 flex-col rounded-b-2xl bg-surface-mid p-5 xl:overflow-hidden">
        <div className="mb-4 shrink-0 flex items-center gap-2">
          <div className="h-px w-4 bg-primary" />
          <h2 className="label-panel">Weight History</h2>
        </div>
        <WeightLogList externalRange={range} />
      </div>
    </div>
  );
}
