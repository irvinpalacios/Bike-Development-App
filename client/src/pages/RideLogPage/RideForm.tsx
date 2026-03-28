import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bike, getBikes } from '../../api/bikes';
import {
  createRide,
  CreateRidePayload,
  Ride,
  updateRide,
  UpdateRidePayload,
} from '../../api/rides';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Spinner } from '../../components/Spinner';
import { getTodayLocalDate } from '../../utils/date';

interface FormState {
  bike_id: string;
  date: string;
  duration_minutes: string;
  avg_hr: string;
  max_hr: string;
  effort_rating: string;
  distance_miles: string;
  elevation_ft: string;
  strava_url: string;
  resistance_level: string;
  distance_miles_stationary: string;
  notes: string;
}

interface RideFormProps {
  mode?: 'create' | 'edit';
  initialRide?: Ride;
  onCancel?: () => void;
  onSuccess?: (ride: Ride) => void;
}

function todayIso(): string {
  return getTodayLocalDate();
}

function createEmptyForm(): FormState {
  return {
    bike_id: '',
    date: todayIso(),
    duration_minutes: '',
    avg_hr: '',
    max_hr: '',
    effort_rating: '5',
    distance_miles: '',
    elevation_ft: '',
    strava_url: '',
    resistance_level: '',
    distance_miles_stationary: '',
    notes: '',
  };
}

function formStateFromRide(ride: Ride): FormState {
  return {
    bike_id: String(ride.bike_id),
    date: ride.date,
    duration_minutes: String(ride.duration_minutes),
    avg_hr: String(ride.avg_hr),
    max_hr: String(ride.max_hr),
    effort_rating: String(ride.effort_rating),
    distance_miles:
      ride.bike_type === 'road' && ride.distance_miles != null
        ? String(ride.distance_miles)
        : '',
    elevation_ft: ride.elevation_ft != null ? String(ride.elevation_ft) : '',
    strava_url: ride.strava_url ?? '',
    resistance_level: ride.resistance_level != null ? String(ride.resistance_level) : '',
    distance_miles_stationary:
      ride.bike_type === 'stationary' && ride.distance_miles != null
        ? String(ride.distance_miles)
        : '',
    notes: ride.notes ?? '',
  };
}

function buildCreateRidePayload(
  form: FormState,
  bikeType: 'road' | 'stationary'
): CreateRidePayload {
  const payload: CreateRidePayload = {
    bike_id: Number(form.bike_id),
    date: form.date,
    duration_minutes: Number(form.duration_minutes),
    avg_hr: Number(form.avg_hr),
    max_hr: Number(form.max_hr),
    effort_rating: Number(form.effort_rating),
    notes: form.notes || null,
  };

  if (bikeType === 'road') {
    payload.distance_miles = form.distance_miles ? Number(form.distance_miles) : undefined;
    payload.elevation_ft = form.elevation_ft ? Number(form.elevation_ft) : null;
    payload.strava_url = form.strava_url || null;
  }

  if (bikeType === 'stationary') {
    payload.resistance_level = Number(form.resistance_level);
    payload.distance_miles = form.distance_miles_stationary
      ? Number(form.distance_miles_stationary)
      : null;
  }

  return payload;
}

function buildUpdateRidePayload(
  form: FormState,
  bikeType: 'road' | 'stationary'
): UpdateRidePayload {
  const payload: UpdateRidePayload = {
    date: form.date,
    duration_minutes: Number(form.duration_minutes),
    avg_hr: Number(form.avg_hr),
    max_hr: Number(form.max_hr),
    effort_rating: Number(form.effort_rating),
    notes: form.notes || null,
  };

  if (bikeType === 'road') {
    // Sending null here lets the server reject a cleared required road distance.
    payload.distance_miles = form.distance_miles ? Number(form.distance_miles) : null;
    payload.elevation_ft = form.elevation_ft ? Number(form.elevation_ft) : null;
    payload.strava_url = form.strava_url || null;
  }

  if (bikeType === 'stationary') {
    payload.resistance_level = form.resistance_level ? Number(form.resistance_level) : null;
    payload.distance_miles = form.distance_miles_stationary
      ? Number(form.distance_miles_stationary)
      : null;
  }

  return payload;
}

function getBikeOptions(
  bikes: Bike[] | undefined,
  mode: 'create' | 'edit',
  initialRide?: Ride
): { value: string | number; label: string }[] {
  const options = (bikes ?? []).map((bike) => ({
    value: bike.id,
    label: `${bike.name} (${bike.type})`,
  }));

  if (
    mode === 'edit' &&
    initialRide &&
    !options.some((option) => Number(option.value) === initialRide.bike_id)
  ) {
    options.unshift({
      value: initialRide.bike_id,
      label: `${initialRide.bike_name ?? `Bike ${initialRide.bike_id}`} (${initialRide.bike_type})`,
    });
  }

  return options;
}

export function RideForm({
  mode = 'create',
  initialRide,
  onCancel,
  onSuccess,
}: RideFormProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(
    initialRide ? formStateFromRide(initialRide) : createEmptyForm()
  );
  const [formError, setFormError] = useState<string | null>(null);

  const { data: bikes, isLoading: bikesLoading } = useQuery({
    queryKey: ['bikes'],
    queryFn: getBikes,
  });

  const bikeOptions = getBikeOptions(bikes, mode, initialRide);
  const selectedBike = bikes?.find((bike) => bike.id === Number(form.bike_id));
  const bikeType = mode === 'edit' ? initialRide?.bike_type ?? null : selectedBike?.type ?? null;
  const successMessage = mode === 'edit' ? 'Ride updated.' : 'Ride logged!';
  const submitLabel = mode === 'edit' ? 'Save Changes' : 'Log Ride';

  const mutation = useMutation({
    mutationFn: async () => {
      if (!bikeType) {
        throw new Error('Please select a bike.');
      }

      if (mode === 'edit') {
        if (!initialRide) {
          throw new Error('Ride details are unavailable.');
        }

        return updateRide(initialRide.id, buildUpdateRidePayload(form, bikeType));
      }

      return createRide(buildCreateRidePayload(form, bikeType));
    },
    onSuccess: (savedRide) => {
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      queryClient.invalidateQueries({ queryKey: ['ride', savedRide.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['bikes'] });

      if (mode === 'create') {
        setForm(createEmptyForm());
      } else {
        setForm(formStateFromRide(savedRide));
      }

      setFormError(null);
      onSuccess?.(savedRide);
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  useEffect(() => {
    if (mode === 'edit' && initialRide) {
      setForm(formStateFromRide(initialRide));
    }

    if (mode === 'create') {
      setForm(createEmptyForm());
    }

    setFormError(null);
    mutation.reset();
  }, [initialRide, mode]);

  const set =
    (field: keyof FormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (!form.bike_id) {
      setFormError('Please select a bike.');
      return;
    }

    mutation.mutate();
  }

  if (mode === 'create' && bikesLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-on-muted">
        <Spinner size="sm" /> Loading bikes...
      </div>
    );
  }

  if (mode === 'create' && (!bikes || bikes.length === 0)) {
    return (
      <p className="text-sm text-amber-400">
        No bikes found. Add a bike in the Equipment page first.
      </p>
    );
  }

  if (mode === 'edit' && !initialRide) {
    return <p className="text-sm text-rose-400">Ride details are unavailable.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Select
        label="Bike"
        required
        value={form.bike_id}
        onChange={set('bike_id')}
        placeholder="Select a bike..."
        options={bikeOptions}
        disabled={mode === 'edit'}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Date"
          type="date"
          required
          value={form.date}
          max={todayIso()}
          onChange={set('date')}
        />
        <Input
          label="Duration (min)"
          type="number"
          required
          min={1}
          max={600}
          placeholder="60"
          value={form.duration_minutes}
          onChange={set('duration_minutes')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Avg HR (bpm)"
          type="number"
          required
          min={40}
          max={220}
          placeholder="145"
          value={form.avg_hr}
          onChange={set('avg_hr')}
        />
        <Input
          label="Max HR (bpm)"
          type="number"
          required
          min={40}
          max={220}
          placeholder="165"
          value={form.max_hr}
          onChange={set('max_hr')}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="label-panel">
          Effort Rating <span className="text-primary">*</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={10}
            value={form.effort_rating}
            onChange={set('effort_rating')}
            className="h-1 flex-1 accent-primary"
          />
          <span className="w-7 text-center font-lexend text-sm font-bold italic text-primary">
            {form.effort_rating}
          </span>
        </div>
        <p className="text-xs text-on-muted/60">1 = very easy · 10 = maximum effort</p>
      </div>

      {bikeType === 'road' && (
        <div className="flex flex-col gap-3 bg-surface-high p-4">
          <p className="label-panel text-primary">Road Ride Fields</p>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Distance (miles)"
              type="number"
              required
              min={0.1}
              step={0.1}
              placeholder="15.5"
              value={form.distance_miles}
              onChange={set('distance_miles')}
            />
            <Input
              label="Elevation (ft)"
              type="number"
              min={0}
              placeholder="850"
              value={form.elevation_ft}
              onChange={set('elevation_ft')}
              hint="Optional"
            />
          </div>
          <Input
            label="Strava URL"
            type="url"
            placeholder="https://www.strava.com/activities/..."
            value={form.strava_url}
            onChange={set('strava_url')}
            hint="Optional"
          />
        </div>
      )}

      {bikeType === 'stationary' && (
        <div className="flex flex-col gap-3 bg-surface-high p-4">
          <p className="label-panel text-tertiary">Stationary Ride Fields</p>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Resistance (1-100)"
              type="number"
              required
              min={1}
              max={100}
              placeholder="45"
              value={form.resistance_level}
              onChange={set('resistance_level')}
            />
            <Input
              label="Est. Distance (miles)"
              type="number"
              min={0.1}
              step={0.1}
              placeholder="12.0"
              value={form.distance_miles_stationary}
              onChange={set('distance_miles_stationary')}
              hint="Optional"
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="label-panel">Notes</label>
        <textarea
          rows={3}
          placeholder="How did the ride feel?"
          value={form.notes}
          onChange={set('notes')}
          className={[
            'bg-surface-high px-3 py-2 text-sm text-on-surface',
            'border border-white/[0.12]',
            'focus:border-primary focus:shadow-glow-primary-focus focus:outline-none',
            'placeholder-on-muted/50 resize-none transition-all duration-150',
            'rounded-none',
            '[color-scheme:dark]',
          ].join(' ')}
        />
      </div>

      {formError && (
        <p className="border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-400">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={mutation.isPending} disabled={!bikeType}>
          {bikeType ? submitLabel : 'Select a bike to continue'}
        </Button>

        {mode === 'edit' && onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      {mutation.isSuccess && (
        <p className="text-sm text-secondary">{successMessage}</p>
      )}
    </form>
  );
}
