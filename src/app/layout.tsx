import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_URL, SOCIAL_DESCRIPTION, SOCIAL_IMAGES } from "@/lib/metadata";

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
    images: SOCIAL_IMAGES,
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
            <Link href="/" className="inline-block leading-none" aria-label="Wrapper Check home">
              <svg
                viewBox="0 0 260 44"
                className="h-9 w-auto"
                role="img"
                aria-label="Wrapper Check"
              >
                <rect x="4" y="4" width="256" height="40" fill="#000000" />
                <rect x="0" y="0" width="256" height="40" fill="#000000" />
                <rect x="2" y="2" width="36" height="36" fill="#E2FF32" />
                <path d="M15 8H9V28H15V24H13V12H15V8Z" fill="#000000" />
                <path d="M25 12H31V32H25V28H27V16H25V12Z" fill="#000000" />
                <rect x="17" y="17" width="6" height="6" fill="#000000" />
                <text
                  x="50"
                  y="26"
                  fill="#F7F5EE"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                  fontWeight="800"
                  fontSize="16"
                  letterSpacing="1.2"
                >
                  WRAPPER<tspan fill="#E2FF32">/</tspan>CHECK
                </text>
              </svg>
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
            <nav aria-label="Submission links" className="flex flex-wrap gap-3 font-mono text-neutral-600">
              <a
                href="https://www.youtube.com/watch?v=c4iQbC8Q-Hk"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[2px] underline-offset-4 hover:text-ink"
              >
                Demo video
              </a>
              <a
                href="https://x.com/wag_mii/status/2130005383288910232"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[2px] underline-offset-4 hover:text-ink"
              >
                X post
              </a>
              <a
                href="https://dorahacks.io/build/53624"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[2px] underline-offset-4 hover:text-ink"
              >
                BUIDL
              </a>
              <span>Built on CoinMarketCap API data · #BuildwithCMC</span>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
