/**
 * Evidence service (FR-5, R-5.7).
 *
 * Everything the `/evidence` page shows, assembled server-side: the endpoint
 * list, per-process credit totals, whether a key is configured, and the
 * freshness of the dataset the rest of the app is serving.
 */

import { creditReport } from "@/lib/cmc/credits";
import { getKeyInfoCached } from "@/lib/cmc/endpoints";
import { describeError } from "@/lib/cmc/errors";
import { getMetrics } from "@/lib/cache/metrics";
import { hasKey } from "@/lib/env";
import type { Freshness } from "@/lib/domain/types";
import { getBoard } from "@/lib/services/board";

export interface EndpointUsed {
  endpoint: string;
  purpose: string;
  credits: string;
}

export const ENDPOINTS_USED: EndpointUsed[] = [
  {
    endpoint: "GET /v5/real-world-assets/map",
    purpose: "Universe of RWA ids and whether each has tokens",
    credits: "0",
  },
  {
    endpoint: "GET /v5/real-world-assets/info",
    purpose: "Asset metadata, including primary exchange for session logic",
    credits: "1 per 250 assets",
  },
  {
    endpoint: "GET /v5/real-world-assets/quotes/latest",
    purpose: "Core call: aggregate quote plus the token-level wrapper breakdown",
    credits: "1 per 250 assets",
  },
  {
    endpoint: "GET /v3/cryptocurrency/quotes/historical",
    purpose: "Per-token history by crypto_id, for the divergence series",
    credits: "per plan",
  },
];

/**
 * Account-level usage from `/v1/key/info`. Null when the key is missing or the
 * plan endpoint cannot be reached: the page must still render.
 */
export interface AccountUsage {
  planCreditLimitMonthly: number | null;
  creditsUsedThisMonth: number | null;
  creditsLeftThisMonth: number | null;
  resetsAt: string | null;
}

export interface EvidenceView {
  endpoints: EndpointUsed[];
  credits: ReturnType<typeof creditReport>;
  usage: AccountUsage | null;
  keyConfigured: boolean;
  freshness: Freshness;
  assetsShown: number;
  wrappersShown: number;
  metrics: ReturnType<typeof getMetrics>;
}

export async function getEvidence(): Promise<EvidenceView> {
  const board = await getBoard();
  return {
    endpoints: ENDPOINTS_USED,
    credits: creditReport(),
    usage: await readUsage(),
    keyConfigured: hasKey(),
    freshness: board.freshness,
    assetsShown: board.data.length,
    wrappersShown: board.data.reduce((sum, row) => sum + row.wrapperCount, 0),
    metrics: getMetrics(),
  };
}

/** One cached `/v1/key/info` read; never throws into the page. */
async function readUsage(): Promise<AccountUsage | null> {
  if (!hasKey()) return null;

  try {
    const info = await getKeyInfoCached();
    const plan = info.data.plan;
    const month = info.data.usage?.current_month;
    return {
      planCreditLimitMonthly: plan?.credit_limit_monthly ?? null,
      creditsUsedThisMonth: month?.credits_used ?? null,
      creditsLeftThisMonth: month?.credits_left ?? null,
      resetsAt: plan?.credit_limit_monthly_reset ?? null,
    };
  } catch (error) {
    console.warn(`[evidence] plan usage unavailable: ${describeError(error)}`);
    return null;
  }
}
