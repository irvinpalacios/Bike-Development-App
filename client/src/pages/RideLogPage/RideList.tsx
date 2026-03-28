import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getRides, Ride, RideFilters } from '../../api/rides';
import { Button } from '../../components/Button';
import { HRZoneBadge } from '../../components/HRZoneBadge';
import { Spinner } from '../../components/Spinner';
import { RideFiltersBar } from './RideFilters';
import { formatDuration, formatRideDate } from './rideFormatting';

const HEADERS = [
  'Date',
  'Bike',
  'Duration',
  'Distance',
  'Avg HR',
  'Zone',
  'Calories',
  'Effort',
  'Panel',
];

interface RideListProps {
  selectedRideId: number | null;
  onSelectRide: (rideId: number) => void;
  /** Quick bike-type filter set by the page-level pill tabs */
  bikeTypeFilter?: RideFilters['bikeType'];
}

export function RideList({ selectedRideId, onSelectRide, bikeTypeFilter }: RideListProps) {
  const [filters, setFilters] = useState<RideFilters>({ page: 1, limit: 20 });

  // Merge the page-level quick filter with local filter state
  const mergedFilters: RideFilters = {
    ...filters,
    bikeType: bikeTypeFilter ?? filters.bikeType,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['rides', mergedFilters],
    queryFn: () => getRides(mergedFilters),
  });

  function handlePageChange(newPage: number) {
    setFilters((prev) => ({ ...prev, page: newPage }));
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-on-muted">
        <Spinner size="sm" /> Loading rides...
      </div>
    );
  }

  if (isError) {
    return (
      <p className="py-4 text-sm text-rose-400">
        Failed to load rides. Make sure the server is running.
      </p>
    );
  }

  const rides = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    // xl: grows to fill remaining column height; table area is the only section that scrolls
    <div className="flex flex-col gap-4 xl:flex-1 xl:min-h-0">
      <RideFiltersBar filters={filters} onChange={setFilters} />

      {rides.length === 0 && (
        <p className="py-8 text-center text-sm text-on-muted">
          No rides found. Log your first ride using the form on the left.
        </p>
      )}

      {rides.length > 0 && (
        // xl: this area is the bounded scroll region — grows to fill remaining column height
        <div className="overflow-x-auto xl:min-h-0 xl:flex-1 xl:overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-surface-high">
              <tr>
                {HEADERS.map((header) => (
                  <th
                    key={header}
                    className="px-3 py-2.5 text-left label-panel whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rides.map((ride: Ride, idx: number) => (
                <tr
                  key={ride.id}
                  onClick={() => onSelectRide(ride.id)}
                  className={[
                    'cursor-pointer transition-colors',
                    selectedRideId === ride.id
                      ? 'bg-primary/10'
                      : idx % 2 === 0
                        ? 'bg-transparent hover:bg-surface-high/40'
                        : 'bg-surface-high/30 hover:bg-surface-high/60',
                  ].join(' ')}
                >
                  <td className="whitespace-nowrap px-3 py-3 text-on-muted">
                    {formatRideDate(ride.date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="font-medium text-on-surface">{ride.bike_name ?? '—'}</span>
                    <span
                      className={[
                        'ml-1.5 px-1.5 py-0.5 text-xs',
                        ride.bike_type === 'road'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-tertiary/15 text-tertiary',
                      ].join(' ')}
                    >
                      {ride.bike_type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-lexend italic font-semibold text-on-surface">
                    {formatDuration(ride.duration_minutes)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-on-muted">
                    {ride.distance_miles != null ? `${ride.distance_miles} mi` : '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-on-muted">
                    {ride.avg_hr} bpm
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <HRZoneBadge zone={ride.hr_zone} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-on-muted">
                    {ride.calories_burned != null ? `${ride.calories_burned} kcal` : '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-on-muted">
                    {ride.effort_rating}/10
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <Button
                      size="sm"
                      variant={selectedRideId === ride.id ? 'secondary' : 'ghost'}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectRide(ride.id);
                      }}
                    >
                      {selectedRideId === ride.id ? 'Selected' : 'View'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.total_pages > 1 && (
        <div className="flex items-center justify-between text-sm text-on-muted">
          <span>
            {pagination.total} ride{pagination.total !== 1 ? 's' : ''} total
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={pagination.page <= 1}
              onClick={() => handlePageChange(pagination.page - 1)}
            >
              ← Prev
            </Button>
            <span className="font-lexend italic font-semibold text-on-surface">
              {pagination.page} / {pagination.total_pages}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={pagination.page >= pagination.total_pages}
              onClick={() => handlePageChange(pagination.page + 1)}
            >
              Next →
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
