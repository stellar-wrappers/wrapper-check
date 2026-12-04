import Link from "next/link";

/** 404 (R-5.9): unknown asset slugs land here instead of an empty page. */

export default function NotFound() {
  return (
    <section className="space-y-6">
      <p className="nb-kicker inline-block border-2 border-ink bg-amber px-2 py-1">404</p>
      <h1 className="text-4xl sm:text-5xl">No such asset here</h1>
      <p className="max-w-2xl text-sm font-medium leading-relaxed">
        Wrapper Check only lists assets with two or more tokenized wrappers that report prices. The
        asset may have a single wrapper, may not be in the RWA dataset, or the link may be wrong.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/board" className="nb-btn">
          Back to the board
        </Link>
        <Link
          href="/issuers"
          className="border-[3px] border-ink bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.08em] shadow-[4px_4px_0_#111] hover:bg-acid"
        >
          Browse issuers
        </Link>
      </div>
    </section>
  );
}
