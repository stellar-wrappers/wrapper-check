/**
 * The only code that calls CMC (R-2.2, R-2.3).
 *
 * Auth header, timeout, retry (5xx and transport failures only, at most 2
 * attempts, jittered backoff) and error normalisation. A 429 is surfaced
 * immediately so the service can degrade instead of sleeping past a serverless
 * timeout. The key is read from env at call time and never appears in an error
 * message, a log line, or a thrown URL.
 */

import "server-only";

import { REQUEST_TIMEOUT_MS, RETRY } from "@/lib/config";
import { CmcError, classifyHttpStatus } from "@/lib/cmc/errors";
import { getEnv } from "@/lib/env";

export interface RequestOptions {
  path: string;
  query?: Record<string, string | number | undefined>;
  /** Revalidate window in seconds for the Next fetch cache. */
  revalidateSeconds: number;
}

function buildUrl(baseUrl: string, path: string, query: RequestOptions["query"]): URL {
  const url = new URL(`${baseUrl.replace(/\/$/, "")}${path}`);
  for (const [name, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(name, String(value));
  }
  return url;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffMs(attempt: number): number {
  return RETRY.baseDelayMs * 2 ** attempt + Math.random() * RETRY.jitterMs;
}

/**
 * Fetch and JSON-parse one CMC path. Throws `CmcError` only: never a raw fetch
 * error, and never a message containing the key.
 */
export async function cmcGet(options: RequestOptions): Promise<unknown> {
  const env = getEnv();
  const url = buildUrl(env.CMC_API_BASE_URL, options.path, options.query);

  let lastError: CmcError | null = null;

  for (let attempt = 0; attempt < RETRY.maxAttempts; attempt += 1) {
    if (attempt > 0) {
      await sleep(backoffMs(attempt - 1));
    }

    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "X-CMC_PRO_API_KEY": env.CMC_API_KEY,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        // Never forward the key to another origin if CMC returns a redirect.
        redirect: "error",
        // Explicit so a build without a key never caches an empty response.
        next: { revalidate: options.revalidateSeconds },
      });

      if (!response.ok) {
        const error = classifyHttpStatus(response.status, await readErrorCode(response));
        // Retry only upstream server failures; 429 must degrade immediately.
        if (error.kind === "server") {
          lastError = error;
          continue;
        }
        throw error;
      }

      try {
        return (await response.json()) as unknown;
      } catch (cause) {
        throw new CmcError("bad_payload", "CMC returned a body that is not JSON", {
          httpStatus: response.status,
          cause,
        });
      }
    } catch (error) {
      if (error instanceof CmcError) {
        if (error.kind === "network" || error.kind === "timeout") {
          lastError = error;
          continue;
        }
        throw error;
      }
      lastError = asTransportError(error);
    }
  }

  throw lastError ?? new CmcError("network", "CMC request failed");
}

async function readErrorCode(response: Response): Promise<number | null> {
  try {
    const body = (await response.clone().json()) as {
      status?: { error_code?: number | string };
    };
    const raw = body.status?.error_code;
    if (raw === undefined || raw === null) return null;
    // The real API sends error_code as a string.
    const code = typeof raw === "string" ? Number(raw) : raw;
    return Number.isFinite(code) ? code : null;
  } catch {
    return null;
  }
}

/** Map a thrown fetch/abort error without ever echoing the request. */
function asTransportError(error: unknown): CmcError {
  const name = error instanceof Error ? error.name : "";
  if (name === "TimeoutError" || name === "AbortError") {
    return new CmcError("timeout", "CMC request timed out");
  }
  return new CmcError("network", "CMC request failed at the network layer", { cause: error });
}
