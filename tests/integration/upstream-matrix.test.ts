import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cmc/endpoints", () => ({
  getRwaMap: vi.fn(),
  getRwaInfo: vi.fn(),
  getRwaQuotesLatest: vi.fn(),
}));

import { resetLastGood } from "@/lib/cache/lastgood";
import { resetSingleflight } from "@/lib/cache/singleflight";
import { resetSnapshotCache } from "@/lib/cache/snapshot";
import { getRwaInfo, getRwaMap, getRwaQuotesLatest } from "@/lib/cmc/endpoints";
import { CmcError, type CmcErrorKind } from "@/lib/cmc/errors";
import { getBoard } from "@/lib/services/board";

const FAILURES: { kind: CmcErrorKind; label: string }[] = [
  { kind: "rate_limit", label: "429 rate limit" },
  { kind: "server", label: "500 server error" },
  { kind: "plan_limit", label: "403 plan limit" },
  { kind: "timeout", label: "timeout" },
  { kind: "bad_payload", label: "malformed payload" },
  { kind: "network", label: "network failure" },
  { kind: "invalid_key", label: "401 invalid key" },
];

beforeEach(() => {
  vi.resetAllMocks();
  resetLastGood();
  resetSingleflight();
  resetSnapshotCache();
});

describe("upstream failure matrix (R-4.8)", () => {
  it.each(FAILURES)("$label degrades to the snapshot without throwing", async ({ kind }) => {
    const error = new CmcError(kind, "upstream failed");
    vi.mocked(getRwaMap).mockRejectedValue(error);
    vi.mocked(getRwaInfo).mockRejectedValue(error);
    vi.mocked(getRwaQuotesLatest).mockRejectedValue(error);

    const result = await getBoard();

    expect(result.freshness.source).toBe("snapshot");
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.freshness.asOf).toEqual(expect.any(String));
  });

  it("degrades rather than serving an empty live board", async () => {
    // A schema-shaped response with no assets must not overwrite last-good with
    // an empty array; it should fall through to the committed snapshot.
    vi.mocked(getRwaMap).mockResolvedValue({ status: {}, data: { rwa_assets: [] } } as never);
    vi.mocked(getRwaInfo).mockResolvedValue({ status: {}, data: { rwa_assets: [] } } as never);
    vi.mocked(getRwaQuotesLatest).mockResolvedValue({
      status: {},
      data: { rwa_assets: [] },
    } as never);

    const result = await getBoard();

    expect(result.freshness.source).toBe("snapshot");
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("never leaks upstream detail into the served result", async () => {
    vi.mocked(getRwaMap).mockRejectedValue(new Error("key ABC123 rejected at https://internal"));
    vi.mocked(getRwaInfo).mockRejectedValue(new Error("boom"));
    vi.mocked(getRwaQuotesLatest).mockRejectedValue(new Error("boom"));

    const result = await getBoard();
    const serialised = JSON.stringify(result);

    expect(serialised).not.toContain("ABC123");
    expect(serialised).not.toContain("internal");
  });
});
