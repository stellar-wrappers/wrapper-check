import { BoardTable } from "@/components/BoardTable";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

/** Board (FR-1). TODO(R-5.2): load `getBoard()` and render rows plus freshness. */
export default function BoardPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Same asset, different wrapper</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Compare how the tokenized wrappers of one real-world asset differ in price,
          liquidity and issuer concentration.
        </p>
      </div>
      <BoardTable />
      <DisclaimerBanner />
    </section>
  );
}
