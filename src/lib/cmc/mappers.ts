/**
 * Wire types to domain types (R-2.6). Wire types must not leak past this file.
 * Nulls are preserved rather than defaulted; the domain decides what is usable.
 *
 * TODO(R-2.6): implement after R-2.1 confirms the shapes against fixtures.
 */

import type { RwaAsset, WrapperToken } from "@/lib/domain/types";
import type { RwaInfoItem, RwaMapItem, RwaQuoteItem, RwaQuoteToken } from "@/lib/cmc/wire";

/** Merge a `map` entry with its optional `info` entry. Returns null for unknown asset types. */
export function toRwaAsset(_map: RwaMapItem, _info: RwaInfoItem | null): RwaAsset | null {
  throw new Error("TODO(R-2.6): toRwaAsset is not implemented yet");
}

/** One wrapper. `issuer_id` stays a string; nulls stay null. */
export function toWrapperToken(_token: RwaQuoteToken): WrapperToken {
  throw new Error("TODO(R-2.6): toWrapperToken is not implemented yet");
}

/** All wrappers of one asset, quarantining records that fail per-item parsing. */
export function toWrapperTokens(_quote: RwaQuoteItem): WrapperToken[] {
  throw new Error("TODO(R-2.6): toWrapperTokens is not implemented yet");
}
