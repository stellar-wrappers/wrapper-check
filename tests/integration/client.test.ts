import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetSingleflight } from "@/lib/cache/singleflight";
import { creditReport, resetCredits } from "@/lib/cmc/credits";
import { getRwaMap } from "@/lib/cmc/endpoints";
import { CmcError } from "@/lib/cmc/errors";
import { resetEnvCache } from "@/lib/env";

const KEY = "test-key-do-not-log-0123456789abcdef";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const emptyMap = {
  status: { credit_count: 0, error_code: "0" },
  data: { rwa_assets: [] },
};

beforeEach(() => {
  process.env.CMC_PRO_API_KEY = KEY;
  process.env.CMC_API_BASE_URL = "https://example.test";
  resetEnvCache();
  resetCredits();
  resetSingleflight();
});

afterEach(() => {
  delete process.env.CMC_API_KEY;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("getRwaMap", () => {
  it("parses a response and records credits", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(emptyMap));
    vi.stubGlobal("fetch", fetchMock);

    const response = await getRwaMap();

    expect(response.data.rwa_assets).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(creditReport().requests).toBe(1);

    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(String(url)).toContain("/v5/real-world-assets/map");
    expect((init.headers as Record<string, string>)["X-CMC_PRO_API_KEY"]).toBe(KEY);
    expect(init.redirect).toBe("error");
  });

  it("does not retry a 429 and surfaces rate_limit immediately", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ status: { error_code: "1008" } }, 429));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getRwaMap()).rejects.toMatchObject({ kind: "rate_limit" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("ignores an empty CMC_API_KEY when CMC_PRO_API_KEY is set", async () => {
    process.env.CMC_API_KEY = "";
    resetEnvCache();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(emptyMap));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getRwaMap()).resolves.toMatchObject({ data: { rwa_assets: [] } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects a non-HTTPS CMC_API_BASE_URL", async () => {
    process.env.CMC_API_BASE_URL = "http://example.test";
    resetEnvCache();

    await expect(getRwaMap()).rejects.toThrow(/Invalid environment/);
  });

  it("does not retry a 400", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ status: { error_code: "1001" } }, 400));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getRwaMap()).rejects.toBeInstanceOf(CmcError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("maps 401 to invalid_key", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 401)));

    await expect(getRwaMap()).rejects.toMatchObject({ kind: "invalid_key" });
  });

  it("maps 403 to plan_limit without retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ status: { error_code: "1014" } }, 403));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getRwaMap()).rejects.toMatchObject({ kind: "plan_limit", errorCode: 1014 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects a non-zero status.error_code even on HTTP 200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({ status: { error_code: "4002" }, data: { rwa_assets: [] } }),
      ),
    );

    await expect(getRwaMap()).rejects.toMatchObject({ kind: "bad_payload", errorCode: 4002 });
  });

  it("maps a non-JSON body to bad_payload", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 200 })));

    await expect(getRwaMap()).rejects.toMatchObject({ kind: "bad_payload" });
  });

  it("never puts the key in a thrown error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError(`failed for key ${KEY}`)));

    let thrown: unknown;
    try {
      await getRwaMap();
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(CmcError);
    const serialised = `${(thrown as Error).message} ${(thrown as Error).stack ?? ""}`;
    expect(serialised).not.toContain(KEY);
  });
});
