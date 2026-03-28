import { apiFetch } from './client';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Bike {
  id: number;
  name: string;
  type: 'road' | 'stationary';
  brand: string | null;
  model: string | null;
  purchase_date: string | null;
  maintenance_notes: string | null;
  deleted_at: string | null;
  created_at: string;
  total_miles: number;
  total_rides: number;
}

export interface CreateBikePayload {
  name: string;
  type: 'road' | 'stationary';
  brand?: string | null;
  model?: string | null;
  purchase_date?: string | null;
  maintenance_notes?: string | null;
}

export interface UpdateBikePayload {
  name?: string;
  brand?: string | null;
  model?: string | null;
  purchase_date?: string | null;
  maintenance_notes?: string | null;
}

// ── API calls ─────────────────────────────────────────────────────────────────

/** Fetch all active bikes (also used to populate the bike selector in RideForm). */
export function getBikes(): Promise<Bike[]> {
  return apiFetch<Bike[]>('/bikes');
}

/** Fetch a single bike by ID. */
export function getBike(id: number): Promise<Bike> {
  return apiFetch<Bike>(`/bikes/${id}`);
}

/** Create a new bike. */
export function createBike(payload: CreateBikePayload): Promise<Bike> {
  return apiFetch<Bike>('/bikes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Update a bike's details (name, brand, model, purchase_date, maintenance_notes). */
export function updateBike(id: number, payload: UpdateBikePayload): Promise<Bike> {
  return apiFetch<Bike>(`/bikes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

/** Soft-delete a bike. Rides linked to this bike are preserved. */
export function deleteBike(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/bikes/${id}`, { method: 'DELETE' });
}
