import "server-only";

import { z } from "zod";

import { horizonGet } from "@/lib/stellar/client";
import { stellarExpertUrl, stellarXUrl, lobstrUrl } from "@/lib/stellar/links";

/** Identity changes rarely; cache the read and keep it off the critical path. */
const IDENTITY_REVALIDATE_SECONDS = 60 * 60;
const IDENTITY_TIMEOUT_MS = 2_000;

export interface StellarIdentity {
  code: string;
  issuer: string;
  homeDomain: string | null;
  /** Horizon `subentry_count`: trustlines plus offers, signers and data entries. */
  subentryCount: number;
  authRequired: boolean;
  authRevocable: boolean;
  authImmutable: boolean;
  clawbackEnabled: boolean;
  links: { expert: string; stellarx: string; lobstr: string };
}

/**
 * The subset of a Horizon account this app reads. Zod because it is third-party
 * data: a shape change must become a missing panel, not a wrong number.
 *
 * Horizon names the clawback flag `auth_clawback_enabled`. The obvious shorter
 * name is never present, so reading it silently reports "disabled" forever.
 */
const accountSchema = z.object({
  home_domain: z.string().nullish(),
  subentry_count: z.number().int().nonnegative().nullish(),
  flags: z
    .object({
      auth_required: z.boolean().nullish(),
      auth_revocable: z.boolean().nullish(),
      auth_immutable: z.boolean().nullish(),
      auth_clawback_enabled: z.boolean().nullish(),
    })
    .nullish(),
});

export type HorizonAccount = z.infer<typeof accountSchema>;

/** Pure mapping from one Horizon account payload to the panel's identity model. */
export function toStellarIdentity(
  code: string,
  issuer: string,
  account: unknown,
): StellarIdentity | null {
  const parsed = accountSchema.safeParse(account);
  if (!parsed.success) return null;

  const value = parsed.data;
  const flags = value.flags ?? {};
  const asset = { code, issuer };

  return {
    code,
    issuer,
    homeDomain: value.home_domain ?? null,
    subentryCount: value.subentry_count ?? 0,
    authRequired: Boolean(flags.auth_required),
    authRevocable: Boolean(flags.auth_revocable),
    authImmutable: Boolean(flags.auth_immutable),
    clawbackEnabled: Boolean(flags.auth_clawback_enabled),
    links: {
      expert: stellarExpertUrl(asset),
      stellarx: stellarXUrl(asset),
      lobstr: lobstrUrl(asset),
    },
  };
}

export async function fetchStellarIdentity(
  code: string,
  issuer: string,
): Promise<StellarIdentity | null> {
  try {
    const account = await horizonGet<unknown>(`/accounts/${issuer}`, {
      revalidateSeconds: IDENTITY_REVALIDATE_SECONDS,
      timeoutMs: IDENTITY_TIMEOUT_MS,
    });
    const identity = toStellarIdentity(code, issuer, account);
    if (!identity) {
      // Public data only: never log headers or keys.
      console.warn(`[stellar] unexpected Horizon account shape for ${issuer}`);
    }
    return identity;
  } catch (error) {
    console.warn(
      `[stellar] Horizon lookup failed for ${issuer}: ${
        error instanceof Error ? error.name : "UnknownError"
      }`,
    );
    return null;
  }
}
