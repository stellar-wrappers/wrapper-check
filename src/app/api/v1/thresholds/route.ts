/**
 * GET /api/v1/thresholds
 *
 * The numbers behind every flag and formula, as JSON. The methodology page
 * states them in prose; this makes the same claims checkable by a client.
 */

import { NextResponse } from "next/server";

import {
  DIVERGENCE_WINDOW_DAYS,
  LOW_TURNOVER_THRESHOLD,
  MIN_INCLUDED_WRAPPERS,
  MIN_VOLUME_USD,
  STALE_AFTER_SECONDS,
  SUSPECT_THRESHOLD,
  VENUE_CONCENTRATION_THRESHOLD,
} from "@/lib/config";

export async function GET() {
  return NextResponse.json(
    {
      eligibility: {
        minVolumeUsd: MIN_VOLUME_USD,
        suspectDeviationFraction: SUSPECT_THRESHOLD,
        staleAfterSeconds: STALE_AFTER_SECONDS,
        minIncludedWrappers: MIN_INCLUDED_WRAPPERS,
      },
      quality: {
        lowTurnoverThreshold: LOW_TURNOVER_THRESHOLD,
        venueConcentrationThreshold: VENUE_CONCENTRATION_THRESHOLD,
      },
      history: { windowDays: DIVERGENCE_WINDOW_DAYS },
      notes: [
        "A wrapper is liquid at or above minVolumeUsd of 24h volume.",
        "suspectDeviationFraction is the distance from the reference price that marks SUSPECT_PRICE.",
        "Excluded wrappers stay visible with their flags; they are not deleted.",
      ],
    },
    { headers: { "cache-control": "public, max-age=3600, s-maxage=3600" } },
  );
}
