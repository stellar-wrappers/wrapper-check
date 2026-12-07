import "server-only";

import { horizonGet } from "@/lib/stellar/client";
import { stellarExpertUrl, stellarXUrl, lobstrUrl } from "@/lib/stellar/links";

export interface StellarIdentity {
  code: string;
  issuer: string;
  homeDomain: string | null;
  numAccounts: number;
  authRequired: boolean;
  authRevocable: boolean;
  authImmutable: boolean;
  clawbackEnabled: boolean;
  lastModified: string | null;
  links: { expert: string; stellarx: string; lobstr: string };
}

export async function fetchStellarIdentity(
  code: string,
  issuer: string,
): Promise<StellarIdentity | null> {
  try {
    const account = (await horizonGet<Record<string, unknown>>(`/accounts/${issuer}`)) as {
      home_domain?: string;
      subentry_count?: number;
      last_modified_time?: string;
      flags?: {
        auth_required?: boolean;
        auth_revocable?: boolean;
        auth_immutable?: boolean;
        clawback_enabled?: boolean;
      };
    };
    const flags = account.flags ?? {};
    const asset = { code, issuer };
    return {
      code,
      issuer,
      homeDomain: account.home_domain ?? null,
      numAccounts: account.subentry_count ?? 0,
      authRequired: Boolean(flags.auth_required),
      authRevocable: Boolean(flags.auth_revocable),
      authImmutable: Boolean(flags.auth_immutable),
      clawbackEnabled: Boolean(flags.clawback_enabled),
      lastModified: account.last_modified_time ?? null,
      links: {
        expert: stellarExpertUrl(asset),
        stellarx: stellarXUrl(asset),
        lobstr: lobstrUrl(asset),
      },
    };
  } catch {
    return null;
  }
}
