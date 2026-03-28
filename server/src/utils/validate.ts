import { getTodayLocalDate } from './date';

/**
 * Server-side input validation helpers.
 * All route handlers must call these before touching the database.
 * Return 400 Bad Request with a descriptive message on failure.
 */

/** True if value is a valid ISO date string (YYYY-MM-DD) and not in the future. */
export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00');
  if (isNaN(d.getTime())) return false;
  // Reject future dates — ride logs and weight logs cannot be for future dates
  const today = getTodayLocalDate();
  return value <= today;
}

/** True if value is a valid ISO date string regardless of whether it is in the future.
 *  Used for fields like purchase_date on bikes. */
export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00');
  return !isNaN(d.getTime());
}

/**
 * Heart rate: integer between 40 and 220 bpm (inclusive).
 */
export function isValidHr(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 40 &&
    value <= 220
  );
}

/**
 * Weight: positive number between 50 and 600 lbs.
 * Values outside this range are flagged as likely data entry errors.
 */
export function isValidWeight(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    value >= 50 &&
    value <= 600
  );
}

/**
 * Distance: positive number greater than 0 miles.
 */
export function isValidDistance(value: unknown): value is number {
  return typeof value === 'number' && value > 0;
}

/**
 * Duration: positive integer between 1 and 600 minutes (10 hours).
 * Values above 600 are flagged as likely data entry errors.
 */
export function isValidDuration(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 600
  );
}

/**
 * Effort rating: integer between 1 and 10 (inclusive).
 */
export function isValidEffortRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 10
  );
}

/**
 * Resistance level (stationary bike): integer between 1 and 100 (inclusive).
 */
export function isValidResistanceLevel(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 100
  );
}

/**
 * Positive integer — used for IDs and weekly_goal.
 */
export function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}
