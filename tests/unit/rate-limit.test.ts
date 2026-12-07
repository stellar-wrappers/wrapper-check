import { beforeEach, describe, expect, it } from "vitest";

import { checkRateLimit, resetRateLimits } from "@/lib/security/rate-limit";

beforeEach(() => {
  resetRateLimits();
});

describe("checkRateLimit", () => {
  it("allows requests up to the limit and then blocks", () => {
    expect(checkRateLimit("api:1", 2, 1_000, 0)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(checkRateLimit("api:1", 2, 1_000, 10)).toMatchObject({
      allowed: true,
      remaining: 0,
    });
    expect(checkRateLimit("api:1", 2, 1_000, 20)).toMatchObject({
      allowed: false,
      retryAfterSeconds: 1,
    });
  });

  it("starts a fresh window after the reset time", () => {
    checkRateLimit("api:1", 1, 1_000, 0);
    expect(checkRateLimit("api:1", 1, 1_000, 500)).toMatchObject({ allowed: false });
    expect(checkRateLimit("api:1", 1, 1_000, 1_000)).toMatchObject({ allowed: true });
  });

  it("isolates keys", () => {
    checkRateLimit("api:1", 1, 1_000, 0);
    expect(checkRateLimit("api:2", 1, 1_000, 0)).toMatchObject({ allowed: true });
  });

  it("stays bounded when live keys exceed the cap", () => {
    for (let index = 0; index < 10_001; index += 1) {
      checkRateLimit(`api:${index}`, 1, 60_000, 0);
    }

    // The window was dropped rather than grown: availability over exact counting,
    // because an unbounded map would eventually kill the instance.
    expect(checkRateLimit("api:0", 1, 60_000, 0).allowed).toBe(true);
  });
});
