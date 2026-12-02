import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  NEXT_PUBLIC_API_URL: z.string().url().refine(
    (url) => url.startsWith("http://") || url.startsWith("https://"),
    "URL must use http or https protocol"
  ),
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  

  NEXT_PUBLIC_CLIENT_TOKEN: z.string().min(1),
  // Optional server-only override for server-side fetches (e.g. WSL2 / Docker
  // where the Next.js Node process can't reach the public API URL via localhost).
  API_INTERNAL_URL: z.string().url().optional(),
  // Server-only shared secret for POST /api/revalidate (sent by the API in the
  // x-revalidate-secret header). When absent the route answers 503.
  REVALIDATE_SECRET: z.string().min(32).optional(),
});

const _env = envSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_CLIENT_TOKEN: process.env.NEXT_PUBLIC_CLIENT_TOKEN,
  API_INTERNAL_URL: process.env.API_INTERNAL_URL,
  REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
});

if (!_env.success) {
  console.error("❌ Invalid environment variables:", _env.error.format());
  throw new Error("Invalid environment variables");
}

export const env = _env.data;
