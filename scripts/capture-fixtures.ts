/**
 * R-1.1: fetch real responses and record them under `fixtures/cmc`.
 *
 * Must strip headers and any key-like string before writing. Costs credits:
 * run once, not in a loop.
 *
 * Usage: pnpm capture:fixtures
 */

async function main(): Promise<void> {
  throw new Error("TODO(R-1.1): capture-fixtures is not implemented yet");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
