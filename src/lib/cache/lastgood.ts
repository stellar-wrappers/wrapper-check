/**
 * In-memory last-good values (R-4.7).
 *
 * Best-effort only: per instance, lost on cold start. Measure whether it earns
 * its keep (A12); delete it if the Next fetch cache and snapshot are enough.
 */

export function getLastGood<T>(_key: string): T | null {
  throw new Error("TODO(R-4.7): getLastGood is not implemented yet");
}

export function setLastGood<T>(_key: string, _value: T): void {
  throw new Error("TODO(R-4.7): setLastGood is not implemented yet");
}
