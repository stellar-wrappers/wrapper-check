/**
 * The only code that calls CMC (R-2.2, R-2.3).
 *
 * Responsibilities: auth header, timeout, retry (429/5xx only, max 2, jittered
 * backoff), redaction of the key from any error, credit accounting.
 *
 * TODO(R-2.2): implement `request`.
 * TODO(R-2.3): retry policy.
 * TODO(R-7.6): keep `server-only` here so a client import fails at build time.
 */

import "server-only";

export interface RequestOptions {
  path: string;
  query?: Record<string, string | number | undefined>;
  /** Revalidate window in seconds for the Next fetch cache. */
  revalidateSeconds: number;
}

/**
 * Fetch and JSON-parse one CMC path. Throws `CmcError` only; never a raw fetch
 * error, and never a message containing the key.
 */
export async function cmcGet<T>(_options: RequestOptions): Promise<T> {
  throw new Error("TODO(R-2.2): cmcGet is not implemented yet");
}
