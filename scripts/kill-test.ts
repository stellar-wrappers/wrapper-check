/**
 * R-1.3: count assets with 2+ tokens and 2+ liquid tokens at several volume
 * floors. Decision gate (A8): fewer than ~15 qualifying assets means stop and
 * revisit the idea with the user instead of building further.
 *
 * Costs credits (one map call plus batched quotes).
 *
 * Usage: pnpm kill-test
 */

import { getRwaMap, getRwaQuotesLatest } from "../src/lib/cmc/endpoints";

const FLOORS = [0, 10_000, 50_000, 100_000];
const GATE = 15;

async function main(): Promise<void> {
  const map = await getRwaMap();
  const ids = map.data.rwa_assets
    .filter((item) => item.has_tokens !== false)
    .map((item) => item.rwa_id);
  const quotes = await getRwaQuotesLatest(ids);

  const withTwoTokens = quotes.data.rwa_assets.filter((quote) => (quote.tokens?.length ?? 0) >= 2);

  console.log(`assets with tokens: ${ids.length}`);
  console.log(`assets with 2+ wrappers: ${withTwoTokens.length}`);

  for (const floor of FLOORS) {
    const qualifying = withTwoTokens.filter((quote) => {
      const liquid = (quote.tokens ?? []).filter(
        (token) => token.price != null && token.price > 0 && (token.volume_24h ?? 0) >= floor,
      );
      return liquid.length >= 2;
    });

    console.log(
      `  floor $${floor.toLocaleString("en-US").padEnd(9)} -> ${String(qualifying.length).padStart(3)} assets with 2+ liquid wrappers`,
    );
  }

  const atDefault = withTwoTokens.filter((quote) => {
    const liquid = (quote.tokens ?? []).filter(
      (token) => token.price != null && token.price > 0 && (token.volume_24h ?? 0) >= 10_000,
    );
    return liquid.length >= 2;
  });

  if (atDefault.length < GATE) {
    console.error(
      `DECISION GATE FAILED: ${atDefault.length} qualifying assets at $10k floor (need ~${GATE}).`,
    );
    process.exitCode = 2;
    return;
  }

  console.log(`DECISION GATE PASSED: ${atDefault.length} qualifying assets at the $10k floor.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
