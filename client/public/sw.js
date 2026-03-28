/**
 * Bike Tracker — Service Worker
 *
 * Responsibilities:
 *  1. Display ride-day nudge notifications (triggered by the page via
 *     registration.showNotification()).
 *  2. On notification click, focus the app window (or open it if closed).
 *
 * Phase 1: client-only. No push subscription, no server-side scheduling.
 */

// Keep the SW alive so showNotification() works immediately after registration.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// ── Notification click handler ────────────────────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // Try to focus an already-open app tab; otherwise open a new one.
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) return client.focus();
        }
        // No open tab found — open the app root
        if (self.clients.openWindow) return self.clients.openWindow('/');
      })
  );
});
