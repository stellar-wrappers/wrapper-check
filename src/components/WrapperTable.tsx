import { FlagBadge } from "@/components/FlagBadge";
import type { DispersionSnapshot } from "@/lib/domain/types";
import { formatBps, formatRatio, formatUsdCompact, formatUsdPrice } from "@/lib/format";

export function WrapperTable({ snapshot }: { snapshot: DispersionSnapshot }) {
  const twoWrappers = snapshot.wrappers.length === 2;

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[46rem] border-collapse text-sm">
          <caption className="sr-only">
            Each tokenized wrapper of this asset, its price and its distance from the reference
            price.
          </caption>
          <thead>
            <tr className="border-b border-neutral-300 text-left dark:border-neutral-700">
              <th scope="col" className="py-2 pr-4 font-medium">Wrapper</th>
              <th scope="col" className="py-2 pr-4 font-medium">Issuer</th>
              <th scope="col" className="py-2 pr-4 font-medium">Price</th>
              <th scope="col" className="py-2 pr-4 font-medium">Deviation</th>
              <th scope="col" className="py-2 pr-4 font-medium">24h volume</th>
              <th scope="col" className="py-2 pr-4 font-medium">Market cap</th>
              <th scope="col" className="py-2 pr-4 font-medium">Turnover</th>
              <th scope="col" className="py-2 pr-4 font-medium">Flags</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.wrappers.map((wrapper) => (
              <tr
                key={wrapper.token.cryptoId}
                className="border-b border-neutral-200 align-top dark:border-neutral-800"
              >
                <td className="py-2 pr-4 font-medium">{wrapper.token.symbol}</td>
                <td className="py-2 pr-4">{wrapper.token.issuerName ?? "—"}</td>
                <td className="py-2 pr-4 tabular-nums">{formatUsdPrice(wrapper.token.priceUsd)}</td>
                <td className="py-2 pr-4 tabular-nums">
                  {twoWrappers && wrapper.deviationBps !== null ? (
                    <span title="With two wrappers the deviations mirror each other; use the spread.">
                      —
                    </span>
                  ) : (
                    formatBps(wrapper.deviationBps)
                  )}
                </td>
                <td className="py-2 pr-4 tabular-nums">
                  {formatUsdCompact(wrapper.token.volume24hUsd)}
                </td>
                <td className="py-2 pr-4 tabular-nums">
                  {formatUsdCompact(wrapper.token.marketCapUsd)}
                </td>
                <td className="py-2 pr-4 tabular-nums">{formatRatio(wrapper.turnover)}</td>
                <td className="py-2 pr-4">
                  <div className="flex flex-wrap gap-1">
                    {wrapper.flags.map((flag) => (
                      <FlagBadge key={flag} flag={flag} />
                    ))}
                    {wrapper.flags.length === 0 ? (
                      <span className="text-xs text-neutral-500">—</span>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-neutral-500">
        Deviation is measured against the volume-weighted reference price of the wrappers that
        are liquid and not suspect.{" "}
        {twoWrappers ? "With two wrappers, read the spread instead." : ""}
      </p>
    </div>
  );
}
