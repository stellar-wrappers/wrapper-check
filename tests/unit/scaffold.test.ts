import { describe, expect, it } from "vitest";
import { DISPERSION_CONFIG, MIN_VOLUME_USD, SUSPECT_THRESHOLD } from "@/lib/config";

// Scaffold smoke test. Domain tests replace this coverage as R-3.x lands.
describe("config", () => {
  it("wires the documented defaults into the domain config", () => {
    expect(DISPERSION_CONFIG.minVolumeUsd).toBe(MIN_VOLUME_USD);
    expect(DISPERSION_CONFIG.suspectThreshold).toBe(SUSPECT_THRESHOLD);
  });

  it("keeps thresholds in a sane range", () => {
    expect(MIN_VOLUME_USD).toBeGreaterThan(0);
    expect(SUSPECT_THRESHOLD).toBeGreaterThan(0);
    expect(SUSPECT_THRESHOLD).toBeLessThan(1);
  });
});
