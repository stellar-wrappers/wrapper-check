/**
 * R-9.1 (P2): poll spreads, apply the persistence rule, notify. Cut first.
 * Runs from `.github/workflows/alerts.yml`.
 *
 * Usage: pnpm alert-check
 */

async function main(): Promise<void> {
  throw new Error("TODO(R-9.1): alert-check is not implemented yet");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
