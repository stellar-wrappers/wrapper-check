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
      <p className="text-sm text-neutral-500">
        No trading venue listed for the underlying asset in this response.
      </p>
    );
  }

  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {venues.map((venue, index) => (
        <li
          key={`${venue.name ?? "venue"}-${venue.ticker ?? index}`}
          className="rounded border border-neutral-300 px-2 py-1 dark:border-neutral-700"
        >
          {venue.url ? (
            <a href={venue.url} rel="noreferrer noopener" target="_blank" className="hover:underline">
              {venue.name ?? "Venue"}
            </a>
          ) : (
            (venue.name ?? "Unknown venue")
          )}
          {venue.ticker ? <span className="text-neutral-500"> · {venue.ticker}</span> : null}
        </li>
      ))}
    </ul>
  );
}
