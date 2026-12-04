/**
 * Write a timestamped, redacted request/response pair under `docs/evidence`
 * for one endpoint. Needed for the hackathon "visible evidence" requirement.
 *
 * Usage: pnpm capture:evidence
 */

async function main(): Promise<void> {
  throw new Error("TODO(R-10.4): capture-evidence is not implemented yet");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
