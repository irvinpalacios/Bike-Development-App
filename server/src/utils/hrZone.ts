/**
 * Heart rate zone calculation.
 *
 * Estimated max HR formula: maxHR = 220 - userAge
 *
 * Zone boundaries (% of max HR):
 *   Zone 1 — Recovery      < 60%
 *   Zone 2 — Aerobic Base  60% – 70%
 *   Zone 3 — Tempo         70% – 80%
 *   Zone 4 — Threshold     80% – 90%
 *   Zone 5 — VO2 Max       > 90%
 */

export const HR_ZONE_NAMES: Record<number, string> = {
  1: 'Recovery',
  2: 'Aerobic Base',
  3: 'Tempo',
  4: 'Threshold',
  5: 'VO2 Max',
};

/**
 * Returns the HR zone (1–5) for a given average heart rate and user age.
 *
 * @param avgHr    - Average heart rate in bpm
 * @param userAge  - User age in years
 */
export function calculateHrZone(avgHr: number, userAge: number): number {
  const maxHr = 220 - userAge;
  const pct = avgHr / maxHr;

  if (pct < 0.60) return 1;
  if (pct < 0.70) return 2;
  if (pct < 0.80) return 3;
  if (pct < 0.90) return 4;
  return 5;
}
