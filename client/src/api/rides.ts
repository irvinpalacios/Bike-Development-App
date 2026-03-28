import { apiFetch } from './client';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Ride {
  id: number;
  bike_id: number;
  bike_type: 'road' | 'stationary';
  bike_name: string | null;
  date: string;
  duration_minutes: number;
  distance_miles: number | null;
  elevation_ft: number | null;
  resistance_level: number | null;
  avg_hr: number;
  max_hr: number;
  hr_zone: number;
  effort_rating: number;
  calories_burned: number | null;
  strava_url: string | null;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface RideListResponse {
  data: Ride[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface RideFilters {
  bikeType?: 'road' | 'stationary';
  from?: string;
  to?: string;
  zone?: number;
  page?: number;
  limit?: number;
}

export interface CreateRidePayload {
  bike_id: number;
  date: string;
  duration_minutes: number;
  distance_miles?: number | null;
  elevation_ft?: number | null;
  resistance_level?: number | null;
  avg_hr: number;
  max_hr: number;
  effort_rating: number;
  strava_url?: string | null;
  notes?: string | null;
}

export interface UpdateRidePayload {
  date?: string;
  duration_minutes?: number;
  distance_miles?: number | null;
  elevation_ft?: number | null;
  resistance_level?: number | null;
  avg_hr?: number;
  max_hr?: number;
  effort_rating?: number;
  strava_url?: string | null;
  notes?: string | null;
}

// ── API calls ─────────────────────────────────────────────────────────────────

/** List rides with optional filters and pagination. */
export function getRides(filters: RideFilters = {}): Promise<RideListResponse> {
  const params = new URLSearchParams();
  if (filters.bikeType) params.set('bikeType', filters.bikeType);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.zone !== undefined) params.set('zone', String(filters.zone));
  if (filters.page !== undefined) params.set('page', String(filters.page));
  if (filters.limit !== undefined) params.set('limit', String(filters.limit));

  const qs = params.toString();
  return apiFetch<RideListResponse>(`/rides${qs ? `?${qs}` : ''}`);
}

/** Fetch a single ride by ID for detail and edit views. */
export function getRide(id: number): Promise<Ride> {
  return apiFetch<Ride>(`/rides/${id}`);
}

/** Create a new ride. Server computes hr_zone and calories_burned. */
export function createRide(payload: CreateRidePayload): Promise<Ride> {
  return apiFetch<Ride>('/rides', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Update an existing ride without allowing bike reassignment. */
export function updateRide(id: number, payload: UpdateRidePayload): Promise<Ride> {
  return apiFetch<Ride>(`/rides/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

/** Soft-delete a ride by ID. */
export function deleteRide(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/rides/${id}`, { method: 'DELETE' });
}
