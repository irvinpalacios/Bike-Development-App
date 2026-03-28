/**
 * Base fetch wrapper — all API calls go through here.
 * Throws a descriptive Error if the response is not 2xx.
 */
export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    // Try to parse a { error: string } body; fall back to HTTP status text
    const body = await res.json().catch(() => null);
    const message =
      body && typeof body.error === 'string'
        ? body.error
        : `HTTP ${res.status}: ${res.statusText}`;
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}
