import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    // R-7.6: the domain layer is pure. No transport, no cache, no env, no I/O.
    files: ["src/lib/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/lib/cmc",
                "@/lib/cmc/*",
                "@/lib/services",
                "@/lib/services/*",
                "@/lib/cache",
                "@/lib/cache/*",
                "@/lib/env",
                "server-only",
                "next",
                "next/*",
              ],
              message:
                "domain must stay pure: take data as arguments instead of importing transport, cache, env or Next.",
            },
            { group: ["node:*"], message: "domain must not perform I/O." },
          ],
        },
      ],
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "domain must not call the network; services do that." },
        { name: "process", message: "domain must not read env; config is passed in." },
      ],
    },
  },
  {
    ignores: [
      ".next/**",
      ".open-next/**",
      ".wrangler/**",
      "freebuff-sites-build/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "fixtures/**",
    ],
  },
]);
