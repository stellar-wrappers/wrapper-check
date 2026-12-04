/** Local prop shape: components never import wire types from `src/lib/cmc`. */
export interface VenueLink {
  exchange: string | null;
  ticker: string | null;
}

/**
 * Placeholder. TODO(R-5.11): show venues from `tradfi_markets` as links, labelled
 * as context, never as a price comparison (D10). Must handle zero, one, or many.
 */
export function UnderlyingVenues({ venues }: { venues: VenueLink[] }) {
  return (
    <ul className="text-sm text-neutral-500">
      {venues.length === 0 ? <li>No venue listed</li> : null}
    </ul>
  );
}
