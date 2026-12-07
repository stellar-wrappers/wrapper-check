import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const contentSecurityPolicy = [
  "default-src 'self'",
  // `'unsafe-inline'` is required by Next's inline bootstrap on statically
  // rendered and ISR routes; a per-request nonce only works with dynamic
  // rendering, which would undo the CDN caching that keeps CMC credits down.
  // There is no HTML-injection sink in the app (no dangerouslySetInnerHTML),
  // and the directives below still block plugins, framing and cross-origin posts.
  `script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProduction ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // AGENTS.md is the project's source of truth; stop `next dev` appending to it.
  agentRules: false,
  // The dev overlay sits on top of the neo-brutalist layout while reviewing it.
  devIndicators: false,
  experimental: { agentUpgrade: false },
  // The snapshot is the last-resort fallback and is read at runtime through
  // `process.cwd()`. Without this the tracer can omit it from a route bundle,
  // which would turn an upstream outage into ENOENT on every page.
  outputFileTracingIncludes: {
    "/**/*": ["./fixtures/snapshot/board.json"],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
