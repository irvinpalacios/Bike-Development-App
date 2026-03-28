/**
 * Formats a Date object as a local ISO-like date string (YYYY-MM-DD).
 * Using local getters avoids UTC rollover bugs in date inputs and day-based UI.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** Returns today's local date string for form defaults and per-day UI state. */
export function getTodayLocalDate(): string {
  return formatLocalDate(new Date());
}
