import type { StellarWrapperIdentity } from "@/lib/services/stellar";

export function StellarIdentity({ entries }: { entries: StellarWrapperIdentity[] }) {
  // The service only returns mapped wrappers, so an empty list means this asset
  // has no verified Stellar identity and the panel should not appear at all.
  if (entries.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-2xl">Stellar identity</h2>
      <p className="max-w-2xl text-xs text-neutral-700">
        Issuer account metadata from Horizon for wrappers verified on Stellar. Context only:
        never a price comparison (D10).
      </p>
      <ul className="space-y-2">
        {entries.map((entry) => (
          <li
            key={entry.cryptoId}
            className="border-[3px] border-ink bg-white p-3 shadow-[4px_4px_0_#111]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold">{entry.symbol}</span>
              {entry.identity ? (
                <>
                  <span className="border-[2px] border-ink bg-acid px-2 py-0.5 font-mono text-xs font-bold">
                    {entry.identity.code}
                  </span>
                  <span className="break-all font-mono text-xs text-neutral-600">
                    {entry.identity.issuer}
                  </span>
                </>
              ) : null}
            </div>
            {entry.identity ? (
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div>
                  <p className="font-bold">Home domain</p>
                  <p className="font-mono">{entry.identity.homeDomain ?? "—"}</p>
                </div>
                <div>
                  <p className="font-bold">Subentries</p>
                  <p className="font-mono">{entry.identity.subentryCount}</p>
                </div>
                <div>
                  <p className="font-bold">Auth flags</p>
                  <p className="font-mono">
                    {entry.identity.authRequired ? "required" : "open"} /{" "}
                    {entry.identity.authRevocable ? "revocable" : "fixed"}
                    {entry.identity.authImmutable ? " / immutable" : ""}
                  </p>
                </div>
                <div>
                  <p className="font-bold">Clawback</p>
                  <p className="font-mono">{entry.identity.clawbackEnabled ? "enabled" : "disabled"}</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-neutral-600">
                Mapped on Stellar, but the issuer account could not be read just now.
              </p>
            )}
            {entry.identity ? (
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <a
                  href={entry.identity.links.expert}
                  rel="noreferrer noopener"
                  target="_blank"
                  className="border-[2px] border-ink bg-white px-2 py-1 font-bold underline decoration-[2px] underline-offset-2 hover:bg-acid"
                >
                  Stellar Expert
                </a>
                <a
                  href={entry.identity.links.stellarx}
                  rel="noreferrer noopener"
                  target="_blank"
                  className="border-[2px] border-ink bg-white px-2 py-1 font-bold underline decoration-[2px] underline-offset-2 hover:bg-acid"
                >
                  StellarX
                </a>
                <a
                  href={entry.identity.links.lobstr}
                  rel="noreferrer noopener"
                  target="_blank"
                  className="border-[2px] border-ink bg-white px-2 py-1 font-bold underline decoration-[2px] underline-offset-2 hover:bg-acid"
                >
                  LOBSTR
                </a>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
