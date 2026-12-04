/**
 * Convenience re-exports of wire item types for `mappers.ts`.
 * Keeps mappers from importing the schema module's internals directly.
 */

import type { z } from "zod";
import type {
  rwaMapItemSchema,
  rwaInfoItemSchema,
  rwaQuoteItemSchema,
  rwaQuoteTokenSchema,
  tradfiMarketSchema,
  rwaHistoricalPointSchema,
  rwaIssuerItemSchema,
  rwaAggregateQuoteSchema,
} from "@/lib/cmc/schemas";

export type RwaMapItem = z.infer<typeof rwaMapItemSchema>;
export type RwaInfoItem = z.infer<typeof rwaInfoItemSchema>;
export type RwaQuoteItem = z.infer<typeof rwaQuoteItemSchema>;
export type RwaQuoteToken = z.infer<typeof rwaQuoteTokenSchema>;
export type TradfiMarket = z.infer<typeof tradfiMarketSchema>;
export type RwaHistoricalPoint = z.infer<typeof rwaHistoricalPointSchema>;
export type RwaIssuerItem = z.infer<typeof rwaIssuerItemSchema>;
export type RwaAggregateQuote = z.infer<typeof rwaAggregateQuoteSchema>;
