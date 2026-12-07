import type { Metadata } from "next";

import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { StatCard } from "@/components/StatCard";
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
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="nb-kicker inline-block border-2 border-ink bg-ink px-2 py-1 text-paper">
            Evidence
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl">Calls, credits, timestamp</h1>
          <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed">
            Which CoinMarketCap endpoints this app calls, what each one costs, and exactly what the
            app is serving right now.
          </p>
        </div>
        <FreshnessBadge freshness={evidence.freshness} />
      </div>

      <SampleDataNotice freshness={evidence.freshness} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Served from"
          value={evidence.freshness.source}
          tone="bg-acid"
          note={formatUtc(evidence.freshness.asOf)}
        />
        <StatCard
          label="Assets / wrappers"
          value={`${evidence.assetsShown} / ${evidence.wrappersShown}`}
        />
        <StatCard
          label="Credits this process"
          value={String(evidence.credits.total)}
          note={`${evidence.credits.requests} request(s)`}
        />
        <StatCard
          label="CMC key"
          value={evidence.keyConfigured ? "set" : "missing"}
          note={evidence.keyConfigured ? "server-side only" : "serving fallback"}
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl">Endpoints used</h2>
        <ul className="space-y-3 lg:hidden">
          {evidence.endpoints.map((endpoint) => (
            <li
              key={endpoint.endpoint}
              className="border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111]"
            >
              <p className="break-all font-mono text-[11px] font-bold">{endpoint.endpoint}</p>
              <p className="mt-1 text-xs leading-snug">{endpoint.purpose}</p>
              <p className="mt-2 border-t-2 border-ink pt-1 font-mono text-xs font-bold">
                {endpoint.credits} credits
              </p>
            </li>
          ))}
        </ul>

        <div className="hidden overflow-x-auto border-[3px] border-ink bg-white shadow-[8px_8px_0_#111] lg:block">
          <table className="nb-table min-w-[42rem]">
            <thead>
              <tr>
                <th scope="col">Endpoint</th>
                <th scope="col">Purpose</th>
                <th scope="col">Credits</th>
              </tr>
            </thead>
            <tbody>
              {evidence.endpoints.map((endpoint) => (
                <tr key={endpoint.endpoint}>
                  <td className="font-mono text-[11px] font-bold">{endpoint.endpoint}</td>
                  <td>{endpoint.purpose}</td>
                  <td className="num whitespace-nowrap">{endpoint.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl">Credit accounting</h2>
        <div className="border-[3px] border-ink bg-white p-4 shadow-[8px_8px_0_#111]">
          <p className="text-sm">
            <span className="font-mono text-lg font-bold">{evidence.credits.total}</span> credits
            across {evidence.credits.requests} upstream request(s) in this process. Per-instance
            counters, reset on cold start.
          </p>
          {evidence.usage ? (
            <p className="mt-2 text-sm">
              Account this month:{" "}
              <span className="font-mono font-bold">
                {evidence.usage.creditsUsedThisMonth ?? "?"}
              </span>
              {evidence.usage.planCreditLimitMonthly !== null
                ? ` of ${evidence.usage.planCreditLimitMonthly}`
                : ""}{" "}
              credits used
              {evidence.usage.resetsAt ? `, resetting ${formatUtc(evidence.usage.resetsAt)}` : ""}.
              Read once an hour from <code className="font-mono">/v1/key/info</code>.
            </p>
          ) : (
            <p className="mt-2 text-sm text-neutral-600">
              Account usage unavailable: no key configured, or the plan endpoint did not answer.
            </p>
          )}
          {Object.keys(evidence.credits.byOperation).length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {Object.entries(evidence.credits.byOperation).map(([operation, credits]) => (
                <li
                  key={operation}
                  className="border-2 border-ink bg-paper px-2 py-1 font-mono text-[11px] shadow-[2px_2px_0_#111]"
                >
                  {operation}: <strong>{credits}</strong>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl">Cache and data-source (per instance)</h2>
        <div className="border-[3px] border-ink bg-white p-4 shadow-[8px_8px_0_#111]">
          <ul className="flex flex-wrap gap-3 text-xs font-bold">
            <li>live: {evidence.metrics.boardLive}</li>
            <li>cache: {evidence.metrics.boardCache}</li>
            <li>snapshot: {evidence.metrics.boardSnapshot}</li>
            {evidence.metrics.lastSnapshotServeAt ? (
              <li>last snapshot serve: {formatUtc(evidence.metrics.lastSnapshotServeAt)}</li>
            ) : null}
          </ul>
          <p className="mt-2 text-xs text-neutral-600">
            Per-instance counters, reset on cold start. This page is the only place they are
            exposed.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl">What a real call looks like</h2>
        <p className="max-w-3xl text-sm">
          The key is read from the server environment and sent as a request header. It never
          reaches the browser, a log line, or an error message. Captured, redacted responses live
          in <code className="border-2 border-ink bg-white px-1 font-mono text-xs">docs/evidence/</code>.
        </p>
        <pre className="nb-pre">
{`// src/lib/cmc/endpoints.ts
export async function getRwaQuotesLatest(rwaIds: number[]) {
  return getParsed(
    "/v5/real-world-assets/quotes/latest",
    { rwa_id: rwaIds.join(",") },   // batched, 250 ids per call
    rwaQuotesLatestResponseSchema,
    "quotes_latest",
    REVALIDATE.quotes,
  );
}

// src/lib/services/asset.ts — divergence, one v3 call per wrapper
const response = await singleflight(\`crypto-history:\${cryptoId}\`, () =>
  getCryptoHistorical(cryptoId, timeStart, timeEnd),
);`}
        </pre>
      </div>
    </section>
  );
}
