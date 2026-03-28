/**
 * Shared ride display helpers keep the list and detail panel visually consistent.
 */

export function formatRideDate(isoDate: string): string {
  return new Date(isoDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${String(remainingMinutes).padStart(2, '0')}m`;
}

/**
 * Road pace is stored implicitly as duration / distance, so we format it on read.
 * Rounded seconds are normalized so `7:60` becomes `8:00`.
 */
export function formatPace(durationMinutes: number, distanceMiles: number | null): string | null {
  if (distanceMiles == null || distanceMiles <= 0) {
    return null;
  }

  const totalMinutesPerMile = durationMinutes / distanceMiles;
  let minutes = Math.floor(totalMinutesPerMile);
  let seconds = Math.round((totalMinutesPerMile - minutes) * 60);

  if (seconds === 60) {
    minutes += 1;
    seconds = 0;
  }

  return `${minutes}:${String(seconds).padStart(2, '0')} /mi`;
}
