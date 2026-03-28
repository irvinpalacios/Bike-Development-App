import { apiFetch } from './client';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface WeightLog {
  id: number;
  date: string;
  weight_lbs: number;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
}

export type WeightRange = '7d' | '30d' | '90d' | 'all';

export interface CreateWeightLogPayload {
  date: string;
  weight_lbs: number;
  notes?: string | null;
}

// ── API calls ─────────────────────────────────────────────────────────────────

/** Fetch weight log entries with optional range filter. */
export function getWeightLogs(range: WeightRange = 'all'): Promise<WeightLog[]> {
  const params = range !== 'all' ? `?range=${range}` : '';
  return apiFetch<WeightLog[]>(`/weight${params}`);
}

/** Add a new weight log entry. Returns 409 if date already has an active entry. */
export function createWeightLog(payload: CreateWeightLogPayload): Promise<WeightLog> {
  return apiFetch<WeightLog>('/weight', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Soft-delete a weight log entry. */
export function deleteWeightLog(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/weight/${id}`, { method: 'DELETE' });
}
