import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wrapper Check",
  description:
    "Compare the tokenized wrappers of the same real-world asset using CoinMarketCap API data.",
};

const NAV = [
  { href: "/", label: "Board" },
  { href: "/issuers", label: "Issuers" },
  { href: "/methodology", label: "Methodology" },
  { href: "/evidence", label: "Evidence" },
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <nav className="mx-auto flex max-w-5xl gap-4 px-4 py-3 text-sm">
            <span className="font-semibold">Wrapper Check</span>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="text-neutral-600 hover:underline dark:text-neutral-400">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
