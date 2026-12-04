/**
 * Normalised CMC errors (R-2.4).
 *
 * Services must be able to tell "degrade to cache" apart from "fatal", so every
 * upstream failure becomes one of these kinds. Never include the request URL or
 * any header value in a message: the key lives in a header.
 */

export type CmcErrorKind =
  | "rate_limit" // 429
  | "plan_limit" // 403 + error code in the 1014 range
  | "invalid_key" // 401 / 403 with a key error
  | "not_found"
  | "timeout"
  | "network"
  | "bad_payload" // schema parse failure
  | "server"; // 5xx

export class CmcError extends Error {
  readonly kind: CmcErrorKind;
  readonly httpStatus: number | null;
  readonly errorCode: number | null;

  constructor(
    kind: CmcErrorKind,
    message: string,
    options: { httpStatus?: number | null; errorCode?: number | null; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "CmcError";
    this.kind = kind;
    this.httpStatus = options.httpStatus ?? null;
    this.errorCode = options.errorCode ?? null;
  }
}

/** Translate an HTTP status (and optional CMC error code) into a typed error. */
export function classifyHttpStatus(status: number, errorCode: number | null): CmcError {
  if (status === 429) {
    return new CmcError("rate_limit", "CMC rate limit reached", { httpStatus: status, errorCode });
  }
  if (status === 401) {
    return new CmcError("invalid_key", "CMC rejected the API key", { httpStatus: status, errorCode });
  }
  if (status === 403) {
    return new CmcError("plan_limit", "CMC plan does not allow this request", {
      httpStatus: status,
      errorCode,
    });
  }
  if (status === 404) {
    return new CmcError("not_found", "CMC endpoint or resource not found", {
      httpStatus: status,
      errorCode,
    });
  }
  if (status >= 500) {
    return new CmcError("server", "CMC server error", { httpStatus: status, errorCode });
  }
  return new CmcError("bad_payload", "CMC rejected the request", { httpStatus: status, errorCode });
}

/** True when a failure should fall back to cache/snapshot instead of failing the page. */
export function isDegradable(error: unknown): boolean {
  return error instanceof CmcError && error.kind !== "invalid_key";
}

/** Short, safe description for logs. Never includes the key or the URL. */
export function describeError(error: unknown): string {
  if (error instanceof CmcError) {
    return `CmcError(${error.kind}${error.httpStatus ? ` ${error.httpStatus}` : ""})`;
  }
  return error instanceof Error ? error.name : "UnknownError";
}
