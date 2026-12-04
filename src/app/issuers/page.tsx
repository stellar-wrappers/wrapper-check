/** Issuer list (FR-6). TODO(R-5.8): load `getIssuers()`. */
export default function IssuersPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Issuers</h1>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Token counts, share of tokenized market cap, and assets covered per issuer.
      </p>
    </section>
  );
}
