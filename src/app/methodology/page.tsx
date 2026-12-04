import { DisclaimerBanner } from "@/components/DisclaimerBanner";

/** Methodology (FR-3). TODO(R-5.6): render docs/METHODOLOGY.md content. */
export default function MethodologyPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Methodology</h1>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Reference price, deviation, spread, turnover, flags and limitations (R-5.6).
      </p>
      <DisclaimerBanner />
    </section>
  );
}
