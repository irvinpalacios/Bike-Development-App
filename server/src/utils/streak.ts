import { formatLocalDate, getTodayLocalDate } from './date';

/**
 * Weekly ride streak calculation.
 *
 * Rules (from PRD §7):
 *  - A "week" is Monday–Sunday.
 *  - A week is "completed" if ≥ 3 rides were logged in that window.
 *  - The current (in-progress) week does NOT break the streak — it is ignored.
 *  - If a past week had < 3 rides, the streak resets to 0.
 *  - Best streak = highest consecutive completed-weeks count ever.
 */

/**
 * Returns the ISO date string (YYYY-MM-DD) for the Monday of the week
 * that contains the given date string.
 */
export function getMondayOf(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  // getDay(): 0 = Sunday, 1 = Monday, …, 6 = Saturday
  // Days since the most recent Monday:
  const daysToMonday = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - daysToMonday);
  return formatLocalDate(d);
}

/** Adds `weeks` weeks to a Monday date string and returns the resulting Monday. */
function addWeeks(mondayStr: string, weeks: number): string {
  const d = new Date(mondayStr + 'T00:00:00');
  d.setDate(d.getDate() + weeks * 7);
  return formatLocalDate(d);
}

/**
 * Calculates the current and all-time best weekly ride streaks.
 *
 * @param rideDates - Array of ISO date strings for all active (non-deleted) rides.
 * @returns         { current, best } streak counts in completed weeks.
 */
export function calculateStreak(rideDates: string[]): { current: number; best: number } {
  if (rideDates.length === 0) return { current: 0, best: 0 };

  // Count rides per week (keyed by Monday date string)
  const weekCounts = new Map<string, number>();
  for (const date of rideDates) {
    const monday = getMondayOf(date);
    weekCounts.set(monday, (weekCounts.get(monday) ?? 0) + 1);
  }

  // Only evaluate completed weeks — the current week is in-progress and excluded
  const todayMonday = getMondayOf(getTodayLocalDate());
  const completedWeeks = Array.from(weekCounts.keys())
    .filter(w => w < todayMonday)
    .sort(); // ascending (oldest first)

  if (completedWeeks.length === 0) return { current: 0, best: 0 };

  let best = 0;
  let streak = 0;
  let prevWeek: string | null = null;

  for (const week of completedWeeks) {
    const qualified = (weekCounts.get(week) ?? 0) >= 3;

    if (!qualified) {
      // This week had < 3 rides — streak is broken
      streak = 0;
      prevWeek = null;
      continue;
    }

    // Check whether this week immediately follows the previous qualified week.
    // A gap (missing week with 0 rides) also breaks the streak.
    const isConsecutive = prevWeek !== null && addWeeks(prevWeek, 1) === week;

    if (prevWeek === null || isConsecutive) {
      streak++;
    } else {
      // Gap between qualified weeks — restart streak
      streak = 1;
    }

    if (streak > best) best = streak;
    prevWeek = week;
  }

  // `streak` now holds the value at the last completed week = current streak
  return { current: streak, best };
}

/**
 * Returns the ISO date string for the Monday of the current week.
 */
export function currentWeekMonday(): string {
  return getMondayOf(getTodayLocalDate());
}
