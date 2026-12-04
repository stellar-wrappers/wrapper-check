/**
 * Server-only environment. Validated lazily so `next build` works without a key.
 *
 * Never import this from a client component: `server-only` makes that a build error.
 */

import "server-only";
import { z } from "zod";

/** CMC_PRO_API_KEY is the documented name; CMC_API_KEY stays supported. */
const rawEnvSchema = z.object({
  CMC_PRO_API_KEY: z.string().min(1).optional(),
  CMC_API_KEY: z.string().min(1).optional(),
  CMC_API_BASE_URL: z.string().min(1).default("https://pro-api.coinmarketcap.com"),
  CACHE_TTL_MULTIPLIER: z.coerce.number().positive().default(1),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const envSchema = rawEnvSchema.transform((raw) => ({
  ...raw,
  CMC_API_KEY: raw.CMC_PRO_API_KEY ?? raw.CMC_API_KEY ?? "",
}));

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

/**
 * Read and validate env once per process. Fails fast with a message that names
 * the missing variable but never echoes a value.
 */
export function getEnv(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Invalid environment: ${missing.join(", ")}. Copy .env.example to .env.local and set a value.`,
    );
  }
  if (!parsed.data.CMC_API_KEY) {
    throw new Error(
      "Missing CMC_PRO_API_KEY. Copy .env.example to .env.local and add your key (never commit it).",
    );
  }

  cached = parsed.data;
  return cached;
}

/** For tests: forget the memoised env. */
export function resetEnvCache(): void {
  cached = null;
}
