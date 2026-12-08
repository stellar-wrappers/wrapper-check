/**
 * Stellar Horizon client for Wrapper Check (server-only).
 *
 * Read-only access to Horizon for asset identity and venue context. Mirrors
 * `src/lib/cmc/client.ts`: timeouts, retry on 5xx/transport, immediate
 * degradation on 429, and redacted error messages. Never called from client
 * components.
 *
 * Stellar DEX prices are context only (D10) — never used as a reference price.
 */

import "server-only";

const DEFAULT_HORIZON = "https://horizon.stellar.org";
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_RETRIES = 2;
const BASE_DELAY_MS = 250;

export class StellarError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "StellarError";
  }
}

function redact(msg: string): string {
  return msg.replace(/(secret|token|key|password)=[^&\s]+/gi, "$1=[redacted]");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface HorizonFetchOptions {
  baseUrl?: string;
  /** Next fetch cache window. Omit for an uncached read. */
  revalidateSeconds?: number;
  /** Per-call timeout; defaults to the 10 s client timeout. */
  timeoutMs?: number;
}

export async function horizonGet<T = unknown>(
  path: string,
  options: HorizonFetchOptions = {},
): Promise<T> {
  const base = (options.baseUrl ?? DEFAULT_HORIZON).replace(/\/$/, "");
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;

  let lastError: StellarError | null = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    if (attempt > 0) await sleep(BASE_DELAY_MS * 2 ** (attempt - 1));
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "error",
        ...(options.revalidateSeconds !== undefined
          ? { next: { revalidate: options.revalidateSeconds } }
          : {}),
      });
      if (!response.ok) {
        const err = new StellarError(`Horizon HTTP ${response.status}`, response.status);
        if (response.status >= 500 && response.status <= 599) {
          lastError = err;
          continue;
        }
        throw err;
      }
      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof StellarError) throw error;
      const name = error instanceof Error ? error.name : "";
      lastError = new StellarError(
        name === "TimeoutError" || name === "AbortError"
          ? "Horizon request timed out"
          : redact(error instanceof Error ? error.message : "Horizon request failed"),
      );
      if (attempt < MAX_RETRIES) continue;
    }
  }
  throw lastError ?? new StellarError("Horizon request failed");
}

export async function fetchHorizonAccount(
  accountId: string,
  options?: HorizonFetchOptions,
) {
  return horizonGet<Record<string, unknown>>(`/accounts/${accountId}`, options);
}
