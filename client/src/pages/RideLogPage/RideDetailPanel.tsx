import { ReactNode, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteRide, getRide, Ride } from '../../api/rides';
import { Button } from '../../components/Button';
import { HRZoneBadge } from '../../components/HRZoneBadge';
import { Spinner } from '../../components/Spinner';
import { RideForm } from './RideForm';
import { formatDuration, formatPace, formatRideDate } from './rideFormatting';

interface RideDetailPanelProps {
  rideId: number | null;
  onClose: () => void;
  onDeleted: () => void;
}

interface MetricCardProps {
  label: string;
  value: string;
  tone?: 'default' | 'primary' | 'tertiary' | 'secondary';
}

function MetricCard({ label, value, tone = 'default' }: MetricCardProps) {
  const toneClass =
    tone === 'primary'
      ? 'text-primary'
      : tone === 'tertiary'
        ? 'text-tertiary'
        : tone === 'secondary'
          ? 'text-secondary'
          : 'text-on-surface';

  return (
    <div className="bg-surface-high p-3">
      <p className="label-panel mb-1">{label}</p>
      <p className={`font-lexend text-lg font-bold italic ${toneClass}`}>{value}</p>
    </div>
  );
}

function DetailSection({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="label-panel text-on-muted">{label}</h3>
      {children}
    </section>
  );
}

function RideSummary({ ride }: { ride: Ride }) {
  const pace =
    ride.bike_type === 'road'
      ? formatPace(ride.duration_minutes, ride.distance_miles)
      : null;
  const isZoneTwoRide = ride.hr_zone === 2;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label-panel mb-2 text-on-muted">Selected Ride</p>
          <h3 className="font-lexend text-2xl font-bold italic text-on-surface">
            {formatRideDate(ride.date)}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-on-surface">
              {ride.bike_name ?? 'Unknown Bike'}
            </span>
            <span
              className={[
                'px-2 py-1 text-xs',
                ride.bike_type === 'road'
                  ? 'bg-primary/15 text-primary'
                  : 'bg-tertiary/15 text-tertiary',
              ].join(' ')}
            >
              {ride.bike_type}
            </span>
          </div>
        </div>
        <HRZoneBadge zone={ride.hr_zone} />
      </div>

      {isZoneTwoRide && (
        <div className="bg-secondary/10 px-3 py-2 text-sm text-secondary">
          Great aerobic base ride. This one landed in Zone 2.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <MetricCard label="Duration" value={formatDuration(ride.duration_minutes)} />
        <MetricCard
          label={ride.bike_type === 'road' ? 'Distance' : 'Est. Distance'}
          value={ride.distance_miles != null ? `${ride.distance_miles} mi` : '—'}
          tone={ride.bike_type === 'road' ? 'primary' : 'tertiary'}
        />
        <MetricCard label="Avg HR" value={`${ride.avg_hr} bpm`} />
        <MetricCard label="Max HR" value={`${ride.max_hr} bpm`} />
        <MetricCard label="Effort" value={`${ride.effort_rating}/10`} />
        <MetricCard
          label="Estimated Calories"
          value={ride.calories_burned != null ? `${ride.calories_burned} kcal` : '—'}
        />

        {ride.bike_type === 'road' && (
          <>
            <MetricCard label="Pace" value={pace ?? '—'} tone="primary" />
            <MetricCard
              label="Elevation"
              value={ride.elevation_ft != null ? `${ride.elevation_ft} ft` : '—'}
              tone="primary"
            />
          </>
        )}

        {ride.bike_type === 'stationary' && (
          <MetricCard
            label="Resistance"
            value={ride.resistance_level != null ? String(ride.resistance_level) : '—'}
            tone="tertiary"
          />
        )}
      </div>

      {ride.strava_url && (
        <DetailSection label="Strava">
          <a
            href={ride.strava_url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            Open activity link
          </a>
        </DetailSection>
      )}

      <DetailSection label="Notes">
        <div className="bg-surface-high p-3 text-sm leading-6 text-on-muted">
          {ride.notes?.trim() ? ride.notes : 'No notes logged for this ride.'}
        </div>
      </DetailSection>
    </div>
  );
}

export function RideDetailPanel({
  rideId,
  onClose,
  onDeleted,
}: RideDetailPanelProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: ride, isLoading, isError, error } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: () => getRide(rideId as number),
    enabled: rideId !== null,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteRide(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['bikes'] });
      setConfirmDelete(false);
      setIsEditing(false);
      onDeleted();
    },
  });

  useEffect(() => {
    setIsEditing(false);
    setConfirmDelete(false);
  }, [rideId]);

  if (rideId === null) {
    return (
      <aside className="rounded-t-none rounded-b-2xl bg-surface-mid p-5 xl:overflow-y-auto">
        <h2 className="label-panel mb-3">Ride Detail</h2>
        <p className="text-sm leading-6 text-on-muted">
          Select a ride from the history table to inspect the full entry, edit it, or
          remove it.
        </p>
      </aside>
    );
  }

  return (
    <aside className="rounded-t-none rounded-b-2xl bg-surface-mid p-5 xl:overflow-y-auto">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="label-panel">Ride Detail</h2>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 py-8 text-sm text-on-muted">
          <Spinner size="sm" /> Loading ride...
        </div>
      )}

      {isError && (
        <div className="flex flex-col gap-3 py-2">
          <p className="text-sm text-rose-400">
            {(error as Error).message || 'Failed to load ride details.'}
          </p>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Back to Ride History
          </Button>
        </div>
      )}

      {!isLoading && !isError && ride && (
        <div className="flex flex-col gap-5">
          {isEditing ? (
            <RideForm
              mode="edit"
              initialRide={ride}
              onCancel={() => setIsEditing(false)}
              onSuccess={() => setIsEditing(false)}
            />
          ) : (
            <>
              <RideSummary ride={ride} />

              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setIsEditing(true)}>
                  Edit Ride
                </Button>

                {confirmDelete ? (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      loading={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(ride.id)}
                    >
                      Confirm Delete
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Keep Ride
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmDelete(true)}
                  >
                    Delete Ride
                  </Button>
                )}
              </div>

              {confirmDelete && (
                <p className="text-sm text-rose-400">
                  This will soft-delete the ride and remove it from your active history.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </aside>
  );
}
