/**
 * MET-based calorie estimation.
 *
 * Formula: calories = duration_minutes × (MET × 3.5 × weight_kg) / 200
 * where weight_kg = weight_lbs / 2.205
 *
 * MET values by perceived effort rating (1–10):
 *   1–2  → MET 4.0  (very light)
 *   3–4  → MET 6.0  (light)
 *   5–6  → MET 8.0  (moderate)
 *   7–8  → MET 10.0 (hard)
 *   9–10 → MET 12.0 (very hard / maximum)
 */

/** Maps effort rating buckets (max of range) to MET values */
const MET_TABLE: Array<{ maxEffort: number; met: number }> = [
  { maxEffort: 2, met: 4.0 },
  { maxEffort: 4, met: 6.0 },
  { maxEffort: 6, met: 8.0 },
  { maxEffort: 8, met: 10.0 },
  { maxEffort: 10, met: 12.0 },
];

/**
 * Returns the MET value for a given effort rating (1–10).
 */
export function getMet(effortRating: number): number {
  for (const entry of MET_TABLE) {
    if (effortRating <= entry.maxEffort) return entry.met;
  }
  return 12.0; // fallback for effort = 10
}

/**
 * Estimates calories burned for a ride.
 * Result is rounded to the nearest integer and labeled "estimated" in the UI.
 *
 * @param durationMinutes - Ride duration in minutes
 * @param effortRating    - Perceived effort 1–10
 * @param weightLbs       - Rider weight in pounds
 */
export function calculateCalories(
  durationMinutes: number,
  effortRating: number,
  weightLbs: number
): number {
  const met = getMet(effortRating);
  const weightKg = weightLbs / 2.205;
  const calories = durationMinutes * (met * 3.5 * weightKg) / 200;
  return Math.round(calories);
}
