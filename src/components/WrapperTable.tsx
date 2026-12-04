import { FlagBadge } from "@/components/FlagBadge";
import type { DispersionSnapshot } from "@/lib/domain/types";
import { formatBps, formatRatio, formatUsdCompact, formatUsdPrice } from "@/lib/format";

export function WrapperTable({ snapshot }: { snapshot: DispersionSnapshot }) {
  const twoWrappers = snapshot.wrappers.length === 2;

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto border-[3px] border-ink bg-white shadow-[8px_8px_0_#111]">
        <table className="nb-table min-w-[48rem]">
          <caption className="sr-only">
            Each tokenized wrapper of this asset, its price and its distance from the reference
            price.
          </caption>
          <thead>
            <tr>
              <th scope="col">Wrapper</th>
              <th scope="col">Issuer</th>
              <th scope="col">Price</th>
              <th scope="col">Deviation</th>
              <th scope="col">24h volume</th>
              <th scope="col">Market cap</th>
              <th scope="col">Turnover</th>
              <th scope="col">Flags</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.wrappers.map((wrapper) => (
              <tr
                key={wrapper.token.cryptoId}
                className={wrapper.included ? undefined : "opacity-70"}
              >
                <td>
                  <span className="font-display text-sm uppercase">{wrapper.token.symbol}</span>
                  {wrapper.included ? null : (
                    <span className="nb-kicker ml-2 text-hot">excluded</span>
                  )}
                </td>
                <td className="text-xs font-bold">{wrapper.token.issuerName ?? "—"}</td>
                <td className="num font-bold">{formatUsdPrice(wrapper.token.priceUsd)}</td>
                <td className="num">
                  {twoWrappers && wrapper.deviationBps !== null ? (
                    <span
                      title="With two wrappers the deviations mirror each other; read the spread."
                      className="text-neutral-500"
                    >
                      —
                    </span>
                  ) : (
                    formatBps(wrapper.deviationBps)
                  )}
                </td>
                <td className="num">{formatUsdCompact(wrapper.token.volume24hUsd)}</td>
                <td className="num">{formatUsdCompact(wrapper.token.marketCapUsd)}</td>
                <td className="num">{formatRatio(wrapper.turnover)}</td>
                <td>
                  <div className="flex max-w-[14rem] flex-wrap gap-1">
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
      <p className="text-xs">
        Deviation is measured against the volume-weighted reference price of wrappers that are
        liquid and not suspect.{" "}
        {twoWrappers ? "With two wrappers, read the spread instead." : ""}
      </p>
    </div>
  );
}
