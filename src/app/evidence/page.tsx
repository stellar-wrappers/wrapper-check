import type { Metadata } from "next";

import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { formatUtc } from "@/lib/format";
import { getEvidence } from "@/lib/services/evidence";

export const metadata: Metadata = {
  title: "Evidence · Wrapper Check",
};

// Shows live credit and freshness counters, so it must not be prerendered.
export const dynamic = "force-dynamic";

export default async function EvidencePage() {
  const evidence = await getEvidence();

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-2xl font-semibold">Evidence</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Which CoinMarketCap endpoints this app calls, what each one costs, and what the app is
            serving right now.
          </p>
        </div>
        <FreshnessBadge freshness={evidence.freshness} />
      </div>

      <SampleDataNotice freshness={evidence.freshness} />

      <div>
        <h2 className="mb-2 text-lg font-semibold">Current dataset</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-neutral-500">Served from</dt>
            <dd className="font-medium">{evidence.freshness.source}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Data timestamp</dt>
            <dd>{formatUtc(evidence.freshness.asOf)}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Assets / wrappers</dt>
            <dd className="tabular-nums">
              {evidence.assetsShown} / {evidence.wrappersShown}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">CMC key</dt>
            <dd>{evidence.keyConfigured ? "configured (server-side)" : "not configured"}</dd>
          </div>
        </dl>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold">Endpoints used</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[38rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-300 text-left dark:border-neutral-700">
                <th scope="col" className="py-2 pr-4 font-medium">Endpoint</th>
                <th scope="col" className="py-2 pr-4 font-medium">Purpose</th>
                <th scope="col" className="py-2 pr-4 font-medium">Credits</th>
              </tr>
            </thead>
            <tbody>
              {evidence.endpoints.map((endpoint) => (
                <tr key={endpoint.endpoint} className="border-b border-neutral-200 dark:border-neutral-800">
                  <td className="py-2 pr-4 font-mono text-xs">{endpoint.endpoint}</td>
                  <td className="py-2 pr-4">{endpoint.purpose}</td>
                  <td className="py-2 pr-4">{endpoint.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold">Credits used this process</h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {evidence.credits.total} credits across {evidence.credits.requests} upstream request(s).
          Per-instance counters only; the authoritative usage lives in the CMC account.
        </p>
        {Object.keys(evidence.credits.byOperation).length > 0 ? (
          <ul className="mt-2 text-sm">
            {Object.entries(evidence.credits.byOperation).map(([operation, credits]) => (
              <li key={operation}>
                <span className="font-mono text-xs">{operation}</span>: {credits}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">What a real call looks like</h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          The key is read from the server environment and sent as a request header. It never
          reaches the browser, a log line, or an error message. Captured, redacted responses land
          in <code>docs/evidence/</code> (R-10.4).
        </p>
        <pre className="overflow-x-auto rounded border border-neutral-300 p-3 text-xs dark:border-neutral-700">
{`// src/lib/cmc/endpoints.ts
export async function getRwaQuotesLatest(rwaIds: number[]) {
  return getParsed(
    "/v5/real-world-assets/quotes/latest",
    { id: rwaIds.join(",") },   // batched, 250 ids per call
    rwaQuotesLatestResponseSchema,
    "quotes_latest",
    REVALIDATE.quotes,
  );
}`}
        </pre>
      </div>
    </section>
  );
}
