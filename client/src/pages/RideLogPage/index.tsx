import { useState } from 'react';
import type { RideFilters } from '../../api/rides';
import { RideDetailPanel } from './RideDetailPanel';
import { RideForm } from './RideForm';
import { RideList } from './RideList';

// Pill tab options that map to the bikeType filter
const BIKE_TYPE_TABS: { label: string; value: RideFilters['bikeType'] }[] = [
  { label: 'All Activities', value: undefined },
  { label: 'Road Cycling',   value: 'road' },
  { label: 'Stationary',     value: 'stationary' },
];

/**
 * Ride Log page — editorial header matching the Activity Log design pattern.
 * Pill tabs for quick bike-type filtering; detail panel opens inline on the right.
 */
export function RideLogPage() {
  const [selectedRideId, setSelectedRideId] = useState<number | null>(null);
  // Quick-filter state — passed down to RideList as an initial filter override
  const [activeType, setActiveType] = useState<RideFilters['bikeType']>(undefined);

  return (
    <div className="flex flex-col gap-6 p-5 lg:p-6 xl:h-full xl:overflow-hidden xl:p-7">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="animate-fade-up shrink-0 flex flex-col gap-4 border-b border-surface-mid pb-5 xl:flex-row xl:items-end xl:justify-between">

        {/* Left: section label + hero heading */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="h-px w-6 bg-secondary" />
            <p className="label-panel text-secondary">Performance Archive</p>
          </div>
          <h1 className="font-lexend text-4xl font-bold italic leading-none tracking-tight text-on-surface xl:text-5xl">
            Activity Log
          </h1>
        </div>

        {/* Right: descriptor + bike-type pill tabs */}
        <div className="flex flex-col items-start gap-3 xl:items-end">
          <p className="text-xs text-on-muted xl:text-right">
            Aggregated telemetry data from your recorded sessions.
          </p>

          {/* Pill tab filter — ALL ACTIVITIES / ROAD CYCLING / STATIONARY */}
          <div className="flex items-center gap-1 rounded-full bg-surface-low p-1">
            {BIKE_TYPE_TABS.map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveType(tab.value)}
                className={[
                  'rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest transition-all duration-200',
                  activeType === tab.value
                    ? 'bg-secondary text-black shadow-glow-secondary'
                    : 'text-on-muted hover:text-on-surface',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content grid ────────────────────────────────────────────────── */}
      {/* On xl: flex row. Form column scrolls internally if tall; list column fills remaining height. */}
      <div className="flex min-h-0 flex-1 flex-col gap-6 xl:flex-row xl:overflow-hidden">

        {/* Log form — fixed width on xl, scrolls if content exceeds available height */}
        <div className="w-full shrink-0 xl:w-80 xl:overflow-y-auto">
          <div className="rounded-b-2xl bg-surface-mid p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="h-px w-4 bg-primary" />
              <h2 className="label-panel">Log a Ride</h2>
            </div>
            <RideForm />
          </div>
        </div>

        {/* Ride list + detail panel — fills remaining horizontal space, both columns fill height */}
        <div className="grid min-h-0 min-w-0 flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem] xl:overflow-hidden">
          <div className="flex min-h-0 flex-col rounded-b-2xl bg-surface-mid p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="h-px w-4 bg-primary" />
              <h2 className="label-panel">Ride History</h2>
            </div>
            <RideList
              selectedRideId={selectedRideId}
              onSelectRide={setSelectedRideId}
              bikeTypeFilter={activeType}
            />
          </div>

          <RideDetailPanel
            rideId={selectedRideId}
            onClose={() => setSelectedRideId(null)}
            onDeleted={() => setSelectedRideId(null)}
          />
        </div>
      </div>
    </div>
  );
}
