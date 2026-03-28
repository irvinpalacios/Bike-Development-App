import { useEffect } from 'react';
import type { DashboardSummary } from '../api/dashboard';
import type { User } from '../api/user';
import { getTodayLocalDate } from '../utils/date';

// ── Day key helpers ───────────────────────────────────────────────────────────

/** Short day keys that match what's stored in users.ride_days. */
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
type DayKey = (typeof DAY_KEYS)[number];

/** Returns today's short day key, e.g. "wed". */
function todayDayKey(): DayKey {
  return DAY_KEYS[new Date().getDay()];
}

/** Returns today's ISO date string, e.g. "2026-03-20". */
function todayIso(): string {
  return getTodayLocalDate();
}

// ── Dismiss helpers ───────────────────────────────────────────────────────────

/** localStorage key scoped to today so it auto-clears each new day. */
function notifDismissKey(): string {
  return `nudge_notif_dismissed_${todayIso()}`;
}

function isNotifDismissed(): boolean {
  try {
    return localStorage.getItem(notifDismissKey()) === '1';
  } catch {
    return false;
  }
}

function markNotifDismissed(): void {
  try {
    localStorage.setItem(notifDismissKey(), '1');
  } catch {
    // localStorage unavailable — silently ignore
  }
}

// ── Notification display ──────────────────────────────────────────────────────

/**
 * Show a browser notification via the registered Service Worker.
 * Falls back to a plain Notification if the SW isn't controlling the page yet.
 */
async function showRideDayNotification(): Promise<void> {
  const title = '🚴 Time to ride!';
  const options: NotificationOptions = {
    body: "Today is one of your preferred ride days. Let's get moving!",
    icon: '/favicon.ico',
    tag: `ride-nudge-${todayIso()}`, // deduplicates: only one notification per day
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, options);
    } else {
      // Fallback: direct Notification (no SW)
      new Notification(title, options);
    }
  } catch {
    // Notification display failed (e.g. SW not yet active) — silently ignore
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────────

/**
 * Checks three conditions on every dashboard load:
 *  1. Today is one of the user's preferred ride days.
 *  2. No ride has been logged today (checked against recent_rides dates).
 *  3. Notification not already sent/dismissed today (localStorage flag).
 *
 * If all pass, requests Notification permission (prompts user once) and,
 * if granted, shows a nudge notification via the Service Worker.
 */
export function useNotificationNudge(
  summary: DashboardSummary | undefined,
  user: User | undefined
): void {
  useEffect(() => {
    // Wait until both data sources are loaded
    if (!summary || !user) return;

    // 1. Is today a preferred ride day?
    const today = todayIso();
    const todayKey = todayDayKey();
    if (!user.ride_days.includes(todayKey)) return;

    // 2. Has a ride already been logged today?
    const rideLoggedToday = summary.recent_rides.some((r) => r.date === today);
    if (rideLoggedToday) return;

    // 3. Already nudged/dismissed today?
    if (isNotifDismissed()) return;

    // Browser doesn't support notifications — bail silently
    if (!('Notification' in window)) return;

    // Mark dismissed before showing so rapid re-renders don't re-trigger
    markNotifDismissed();

    if (Notification.permission === 'granted') {
      showRideDayNotification();
    } else if (Notification.permission === 'default') {
      // Prompt user — must be triggered by a user gesture in some browsers,
      // but works on page load in Chrome/Edge for installed PWAs.
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') showRideDayNotification();
      });
    }
    // If permission === 'denied' we don't ask again
  }, [summary, user]);
}
