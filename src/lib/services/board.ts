/**
 * Board service (R-4.4, FR-1).
 *
 * Live, then in-memory last-good, then the committed snapshot. Never throws to
 * the page for an upstream failure; `freshness.source` says what was served.
 */

import {
  DISPERSION_CONFIG,
  LAST_GOOD_MAX_AGE_SECONDS,
  VENUE_CONCENTRATION_THRESHOLD,
} from "@/lib/config";
import { getLastGood, lastGoodAgeSeconds, setLastGood } from "@/lib/cache/lastgood";
import { recordBoardSource } from "@/lib/cache/metrics";
import { readSnapshot } from "@/lib/cache/snapshot";
import { singleflight } from "@/lib/cache/singleflight";
import { CmcError, describeError } from "@/lib/cmc/errors";
import { getRwaInfo, getRwaMap, getRwaQuotesLatest } from "@/lib/cmc/endpoints";
import { toRwaAsset, toUnderlyingVenues, toWrapperTokens } from "@/lib/cmc/mappers";
import { computeDispersion, totalMarketCapUsd } from "@/lib/domain/dispersion";
import { mergeFlags, venueConcentrationFlags } from "@/lib/domain/flags";
import type { BoardRow, ServiceResult } from "@/lib/domain/types";
import { buildFreshness } from "@/lib/services/freshness";

const LAST_GOOD_KEY = "board";

interface LastGoodBoard {
  rows: BoardRow[];
  fetchedAt: string;
}

/** Board rows for every asset with two or more wrappers, largest tokenized market cap first. */
export async function getBoard(): Promise<ServiceResult<BoardRow[]>> {
  const now = new Date().toISOString();

  try {
    const rawRows = await singleflight(LAST_GOOD_KEY, loadBoardFromCmc);
    const rows = enrichVenueFlags(rawRows);
    // A valid-but-empty response is not a usable board. Degrade instead of
    // overwriting last-good with an empty array that would blank later requests.
    if (rows.length === 0) {
      throw new CmcError("bad_payload", "CMC returned an empty board");
    }
    setLastGood<LastGoodBoard>(LAST_GOOD_KEY, { rows, fetchedAt: now });
    recordBoardSource("live");
    return { data: rows, freshness: buildFreshness({ source: "live", asOf: now, now }) };
  } catch (error) {
    console.warn(`[board] CMC unavailable: ${describeError(error)}`);
  }

  const cached = getLastGood<LastGoodBoard>(LAST_GOOD_KEY);
  const age = lastGoodAgeSeconds(LAST_GOOD_KEY);
  // Past the window the snapshot is the more honest floor: its `builtAt` is
  // fixed and shown, instead of a board this instance happened to see hours ago.
  if (cached && age !== null && age < LAST_GOOD_MAX_AGE_SECONDS) {
    recordBoardSource("cache");
    return {
      data: enrichVenueFlags(cached.rows),
      freshness: buildFreshness({ source: "cache", asOf: cached.fetchedAt, now }),
    };
  }

  const snapshot = await readSnapshot();
  recordBoardSource("snapshot");
  return {
    data: enrichVenueFlags(snapshot.board),
    freshness: buildFreshness({
      source: "snapshot",
      asOf: snapshot.builtAt,
      now,
      sample: snapshot.sample,
    }),
  };
}

/** Add the venue-concentration quality flag to each row's asset flags. */
function enrichVenueFlags(rows: BoardRow[]): BoardRow[] {
  return rows.map((row) => {
    const extra = venueConcentrationFlags(
      (row.venues ?? []).map((venue) => venue.name),
      VENUE_CONCENTRATION_THRESHOLD,
    );
    if (extra.length === 0) return row;
    return {
      ...row,
      snapshot: {
        ...row.snapshot,
        assetFlags: mergeFlags(row.snapshot.assetFlags, extra),
      },
    };
  });
}

async function loadBoardFromCmc(): Promise<BoardRow[]> {
  const fetchedAt = new Date().toISOString();

  const map = await getRwaMap();
  const tracked = map.data.rwa_assets.filter((item) => item.has_tokens !== false);
  const ids = tracked.map((item) => item.rwa_id);

  if (ids.length === 0) return [];

  const [info, quotes] = await Promise.all([getRwaInfo(ids), getRwaQuotesLatest(ids)]);
  const mapById = new Map(tracked.map((item) => [item.rwa_id, item]));
  const infoById = new Map(info.data.rwa_assets.map((item) => [item.rwa_id, item]));

  const rows: BoardRow[] = [];

  for (const quote of quotes.data.rwa_assets) {
    const mapItem = mapById.get(quote.rwa_id);
    if (!mapItem) continue;

    const asset = toRwaAsset(mapItem, infoById.get(quote.rwa_id) ?? null);
    if (!asset) continue;

    const { tokens, dropped } = toWrapperTokens(quote);
    if (dropped > 0) {
      console.warn(`[board] quarantined ${dropped} token(s) for rwa_id ${asset.rwaId}`);
    }
    // Single-wrapper assets are not a dispersion story; they belong to issuer views only.
    if (tokens.length < 2) continue;

    const asOf = quote.last_updated ?? fetchedAt;

    rows.push({
      asset,
      snapshot: computeDispersion({ asset, tokens, asOf, fetchedAt }, DISPERSION_CONFIG),
      wrapperCount: tokens.length,
      totalTokenizedMarketCapUsd: totalMarketCapUsd(tokens),
      venues: toUnderlyingVenues(quote),
    });
  }

  return rows.sort((a, b) => b.totalTokenizedMarketCapUsd - a.totalTokenizedMarketCapUsd);
}
