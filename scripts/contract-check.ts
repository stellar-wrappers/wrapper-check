/**
 * R-2.8: diff live response shapes against the Zod schemas in
 * `src/lib/cmc/schemas.ts`. Manual only; costs credits. Closes A11.
 *
 * Usage: pnpm contract-check
 */

async function main(): Promise<void> {
  throw new Error("TODO(R-2.8): contract-check is not implemented yet");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
