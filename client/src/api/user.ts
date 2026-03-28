import { apiFetch } from './client';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  age: number;
  weight_lbs: number;
  goal_weight: number;
  weekly_goal: number;
  /** Parsed from JSON — e.g. ["mon","wed","fri"] */
  ride_days: string[];
  created_at: string;
  updated_at: string;
}

export interface UpdateUserPayload {
  name?: string;
  age?: number;
  weight_lbs?: number;
  goal_weight?: number;
  weekly_goal?: number;
  ride_days?: string[];
}

// ── API calls ─────────────────────────────────────────────────────────────────

/**
 * Fetch the single user profile.
 * Returns 404 if no profile has been created yet (first-time setup).
 */
export function getUser(): Promise<User> {
  return apiFetch<User>('/user');
}

/**
 * Upsert the user profile.
 * On first call (no user exists) all required fields must be supplied.
 * Subsequent calls can update any subset of fields.
 */
export function updateUser(payload: UpdateUserPayload): Promise<User> {
  return apiFetch<User>('/user', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
