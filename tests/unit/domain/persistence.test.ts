import { describe, expect, it } from "vitest";

import { daysAboveSpread } from "@/lib/domain/history";
import type { DivergencePoint } from "@/lib/domain/types";

function point(day: string, spreadBps: number | null): DivergencePoint {
  return { t: `${day}T00:00:00.000Z`, spreadBps, perToken: {} };
}

describe("daysAboveSpread", () => {
  it("counts days at or above the threshold", () => {
    const points = [point("2026-12-01", 10), point("2026-12-02", 50), point("2026-12-03", 75)];

    expect(daysAboveSpread(points, 50)).toBe(2);
    expect(daysAboveSpread(points, 25)).toBe(2);
    expect(daysAboveSpread(points, 80)).toBe(0);
  });

  it("ignores days where fewer than two wrappers had a price", () => {
    expect(daysAboveSpread([point("2026-12-01", null)], 25)).toBe(0);
  });

  it("returns zero for an empty series", () => {
    expect(daysAboveSpread([], 50)).toBe(0);
  });
});
