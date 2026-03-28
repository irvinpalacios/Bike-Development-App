import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBikes } from '../../api/bikes';
import { BikeCard } from './BikeCard';
import { AddBikeForm } from './AddBikeForm';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';

export function EquipmentPage() {
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: bikes, isLoading, isError } = useQuery({
    queryKey: ['bikes'],
    queryFn: getBikes,
  });

  return (
    <div className="flex flex-col gap-6 p-5 lg:p-6 xl:h-full xl:overflow-hidden xl:p-7">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="shrink-0 flex flex-col gap-4 border-b border-surface-mid pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="h-px w-6 bg-secondary" />
            <p className="label-panel text-secondary">Garage</p>
          </div>
          <h1 className="font-lexend text-4xl font-bold italic leading-none tracking-tight text-on-surface xl:text-5xl">
            Equipment
          </h1>
        </div>

        {!showAddForm && (
          <Button onClick={() => setShowAddForm(true)}>+ Add Bike</Button>
        )}
      </div>

      {/* Add bike form — bg-shift reveal */}
      {showAddForm && (
        <div className="rounded-b-2xl bg-surface-mid p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-px w-4 bg-primary" />
            <h2 className="label-panel">Add a New Bike</h2>
          </div>
          <AddBikeForm onCancel={() => setShowAddForm(false)} />
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center gap-2 py-8 text-sm text-on-muted">
          <Spinner size="sm" /> Loading bikes…
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="py-4 text-sm text-rose-400">
          Failed to load bikes. Make sure the server is running.
        </p>
      )}

      {/* Empty state */}
      {!isLoading && !isError && bikes?.length === 0 && !showAddForm && (
        <div className="bg-surface-mid rounded-t-none rounded-b-2xl py-16 text-center">
          <p className="font-lexend text-2xl italic font-bold text-on-muted/30">—</p>
          <p className="mt-2 text-sm font-medium text-on-surface">No bikes yet</p>
          <p className="text-sm text-on-muted">Click "Add Bike" to register your first bike.</p>
        </div>
      )}

      {/* Bike cards grid — scrolls internally if many bikes are added */}
      {bikes && bikes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:content-start">
          {bikes.map((bike) => (
            <BikeCard key={bike.id} bike={bike} />
          ))}
        </div>
      )}
    </div>
  );
}
