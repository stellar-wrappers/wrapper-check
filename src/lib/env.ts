/**
 * Server-only environment. Validated lazily so `next build` works without a key.
 *
 * Never import this from a client component: `server-only` makes that a build error.
 */

import "server-only";
import { z } from "zod";

/** Treat an empty variable as unset, not as an invalid value. */
const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

/** CMC_PRO_API_KEY is the documented name; CMC_API_KEY stays supported. */
const optionalKey = z.preprocess(emptyToUndefined, z.string().min(1).optional());

const rawEnvSchema = z.object({
  CMC_PRO_API_KEY: optionalKey,
  CMC_API_KEY: optionalKey,
  CMC_API_BASE_URL: z
    .string()
    .url()
    .refine((value) => value.startsWith("https://"), {
      message: "CMC_API_BASE_URL must use https://",
    })
    .default("https://pro-api.coinmarketcap.com"),
  CACHE_TTL_MULTIPLIER: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive().default(1),
  ),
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

/**
 * Whether a CMC key is configured, using the same alias and empty-string rules
 * as `getEnv()`. Pages must not read `process.env` directly: two copies of this
 * rule drift, and `/evidence` then reports the wrong answer.
 */
export function hasKey(): boolean {
  return Boolean(process.env.CMC_PRO_API_KEY || process.env.CMC_API_KEY);
}

/** For tests: forget the memoised env. */
export function resetEnvCache(): void {
  cached = null;
}
