/**
 * ISR cache tags shared by server-side fetches and the on-demand
 * `/api/revalidate` route. Only tags listed here can be revalidated.
 */
export const CACHE_TAGS = {
  PARTNERS: "partners",
  ARTICLES: "articles",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export const CACHE_TAG_VALUES: readonly CacheTag[] = Object.values(CACHE_TAGS);

/** Fallback revalidation window (seconds) when the API webhook is not received. */
export const PUBLIC_DATA_REVALIDATE_SECONDS = 3600;

/** Header carrying the shared secret on POST /api/revalidate. */
export const REVALIDATE_SECRET_HEADER = "x-revalidate-secret";
