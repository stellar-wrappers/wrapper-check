/**
 * In-memory last-good values (R-4.7).
 *
 * Best-effort only: per instance, lost on cold start. Measurement (A12) decides
 * whether this stays; the committed snapshot is the guaranteed floor.
 */

interface Entry {
  value: unknown;
  storedAt: number;
}

const store = new Map<string, Entry>();

export function getLastGood<T>(key: string): T | null {
  const entry = store.get(key);
  return entry ? (entry.value as T) : null;
}

export function setLastGood<T>(key: string, value: T): void {
  store.set(key, { value, storedAt: Date.now() });
}

/** Age in seconds of the stored value, or null when absent. */
export function lastGoodAgeSeconds(key: string): number | null {
  const entry = store.get(key);
  return entry ? Math.max(0, (Date.now() - entry.storedAt) / 1000) : null;
}

/** Test helper. */
export function resetLastGood(): void {
  store.clear();
}
