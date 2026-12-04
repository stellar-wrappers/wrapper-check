import { FlagBadge } from "@/components/FlagBadge";
import type { DispersionSnapshot } from "@/lib/domain/types";
import { formatBps, formatRatio, formatUsdCompact, formatUsdPrice } from "@/lib/format";

export function WrapperTable({ snapshot }: { snapshot: DispersionSnapshot }) {
  const twoWrappers = snapshot.wrappers.length === 2;

  return (
    <div className="space-y-2">
      {/* Phones and tablets: one card per wrapper, metrics in a two-column grid. */}
      <ul className="space-y-3 lg:hidden">
        {snapshot.wrappers.map((wrapper) => (
          <li
            key={wrapper.token.cryptoId}
            className={`border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111] ${
              wrapper.included ? "" : "opacity-80"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-lg uppercase leading-none">{wrapper.token.symbol}</p>
                <p className="mt-1 truncate text-xs font-bold">
                  {wrapper.token.issuerName ?? "Unknown issuer"}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="nb-label text-[9px]">price</p>
                <p className="font-mono text-base font-bold leading-none">
                  {formatUsdPrice(wrapper.token.priceUsd)}
                </p>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t-2 border-ink pt-2">
              <div>
                <dt className="nb-label text-[9px]">deviation</dt>
                <dd className="font-mono text-sm">
                  {twoWrappers && wrapper.deviationBps !== null
                    ? "— (read spread)"
                    : formatBps(wrapper.deviationBps)}
                </dd>
              </div>
              <div>
                <dt className="nb-label text-[9px]">24h volume</dt>
                <dd className="font-mono text-sm">
                  {formatUsdCompact(wrapper.token.volume24hUsd)}
                </dd>
              </div>
              <div>
                <dt className="nb-label text-[9px]">market cap</dt>
                <dd className="font-mono text-sm">{formatUsdCompact(wrapper.token.marketCapUsd)}</dd>
              </div>
              <div>
                <dt className="nb-label text-[9px]">turnover</dt>
                <dd className="font-mono text-sm">{formatRatio(wrapper.turnover)}</dd>
              </div>
            </dl>

            <div className="mt-2 flex flex-wrap items-center gap-1">
              {wrapper.included ? null : (
                <span className="border-2 border-ink bg-hot px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.08em] shadow-[2px_2px_0_#111]">
                  excluded
                </span>
              )}
              {wrapper.flags.map((flag) => (
                <FlagBadge key={flag} flag={flag} />
              ))}
            </div>
          </li>
        ))}
      </ul>

      {/* Wide screens: the full comparison table. */}
      <div className="hidden overflow-x-auto border-[3px] border-ink bg-white shadow-[8px_8px_0_#111] lg:block">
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
              <tr key={wrapper.token.cryptoId} className={wrapper.included ? undefined : "opacity-70"}>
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
        liquid and not suspect. {twoWrappers ? "With two wrappers, read the spread instead." : ""}
      </p>
    </div>
  );
}
