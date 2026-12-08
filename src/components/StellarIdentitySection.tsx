import { Suspense } from "react";

import { StellarIdentity } from "@/components/StellarIdentity";
import type { WrapperMetrics } from "@/lib/domain/types";
import { getStellarIdentityForWrappers } from "@/lib/services/stellar";

async function StellarIdentityBody({ wrappers }: { wrappers: WrapperMetrics[] }) {
  const entries = await getStellarIdentityForWrappers(wrappers);
  return <StellarIdentity entries={entries} />;
}

/**
 * Horizon is a third-party dependency. Keeping the read inside Suspense means an
 * asset page streams its board data first and the identity panel arrives after,
 * instead of holding the whole render on a slow issuer.
 */
export function StellarIdentitySection({ wrappers }: { wrappers: WrapperMetrics[] }) {
  return (
    <Suspense fallback={null}>
      <StellarIdentityBody wrappers={wrappers} />
    </Suspense>
  );
}
