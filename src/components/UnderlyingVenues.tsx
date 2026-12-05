/**
 * Venues where the underlying trades, as links only. Context, never a price
 * comparison (D10). Real shape from quotes/latest (verified 2026-12-04):
 * { exchange: { slug, name, exchange_id }, ticker, market_url }.
 */

export interface VenueLink {
  name: string | null;
  ticker: string | null;
  url: string | null;
}

export function UnderlyingVenues({ venues }: { venues: VenueLink[] }) {
  if (venues.length === 0) {
    return (
      <p className="text-sm text-neutral-600">
        No trading venue listed for the underlying asset in this response.
      </p>
    );
  }

  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {venues.map((venue, index) => (
        <li
          key={`${venue.name ?? "venue"}-${venue.ticker ?? index}`}
          className="border-[2px] border-ink bg-white px-2 py-1 shadow-[2px_2px_0_#111]"
        >
          {venue.url?.startsWith("https://") ? (
            <a
              href={venue.url}
              rel="noreferrer noopener"
              target="_blank"
              className="font-bold underline decoration-[2px] underline-offset-2 hover:bg-acid"
            >
              {venue.name ?? "Venue"}
            </a>
          ) : (
            <span className="font-bold">{venue.name ?? "Unknown venue"}</span>
          )}
          {venue.ticker ? <span className="ml-1 font-mono text-xs">· {venue.ticker}</span> : null}
        </li>
      ))}
    </ul>
  );
}
