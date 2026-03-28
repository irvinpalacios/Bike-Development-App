/**
 * Formats a Date object as a local ISO-like date string (YYYY-MM-DD).
 * This keeps day-based validation aligned with the server's local timezone.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** Returns today's local date string for validation and current-week calculations. */
export function getTodayLocalDate(): string {
  return formatLocalDate(new Date());
}
