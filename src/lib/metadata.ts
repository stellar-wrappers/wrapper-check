/** Absolute site origin, used for canonical and social URLs. */
export const SITE_URL = "https://wrapper-check.vercel.app";

export const SOCIAL_DESCRIPTION =
  "One real-world asset, several tokenized wrappers. Compare prices and measure the spread.";

/**
 * Shared card image. Next replaces a parent's `openGraph` wholesale when a page
 * declares its own, so every page that sets one re-declares these.
 */
export const SOCIAL_IMAGES = [
  {
    url: "/og.png",
    width: 1200,
    height: 630,
    alt: "Wrapper Check: one asset, many wrappers, one spread",
  },
];
