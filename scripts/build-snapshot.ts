/**
 * R-4.2: build `fixtures/snapshot` from live data so the app survives the
 * Basic-tier reversion and any CMC outage. Run before submission (R-8.5).
 *
 * Usage: pnpm build:snapshot
 */

async function main(): Promise<void> {
  throw new Error("TODO(R-4.2): build-snapshot is not implemented yet");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
