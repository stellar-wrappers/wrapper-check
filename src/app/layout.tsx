import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

/** Absolute base so shared links resolve the card image instead of a relative path. */
const SITE_URL = "https://wrapper-check.vercel.app";
const SOCIAL_DESCRIPTION =
  "One real-world asset, several tokenized wrappers. Compare prices and measure the spread.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Wrapper Check", template: "%s" },
  description:
    "Compare the tokenized wrappers of the same real-world asset using CoinMarketCap API data.",
  openGraph: {
    title: "Wrapper Check",
    description: SOCIAL_DESCRIPTION,
    type: "website",
    siteName: "Wrapper Check",
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "Wrapper Check: one asset, many wrappers, one spread" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wrapper Check",
    description: SOCIAL_DESCRIPTION,
    images: ["/og.png"],
  },
};

const NAV = [
  { href: "/board", label: "Board" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/issuers", label: "Issuers" },
  { href: "/methodology", label: "Method" },
  { href: "/evidence", label: "Evidence" },
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border-3 focus:border-ink focus:bg-acid focus:px-3 focus:py-2 focus:text-xs focus:font-black focus:uppercase"
        >
          Skip to content
        </a>
        <header className="border-b-[4px] border-ink bg-paper">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
            <Link
              href="/"
              className="border-[3px] border-ink bg-ink px-3 py-1.5 font-display text-sm font-black uppercase tracking-[0.08em] text-paper"
            >
              Wrapper<span className="text-acid">/</span>Check
            </Link>
            <nav aria-label="Main" className="flex flex-wrap gap-2 text-xs font-black uppercase">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border-[3px] border-ink bg-white px-2.5 py-1.5 tracking-[0.08em] transition-transform hover:-translate-y-0.5 hover:bg-acid"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <span className="nb-kicker ml-auto hidden text-neutral-600 sm:block">
              CMC API · RWA track
            </span>
          </div>
        </header>

        <main id="main" className="mx-auto max-w-6xl px-4 py-10">{children}</main>

        <footer className="mt-10 border-t-[4px] border-ink bg-paper">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs">
            <p className="font-bold uppercase tracking-wide">
              Informational only · not financial advice
            </p>
            <p className="font-mono text-neutral-600">
              Built on CoinMarketCap API data · #BuildwithCMC
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
