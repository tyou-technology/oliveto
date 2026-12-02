import { timingSafeEqual } from "crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  CACHE_TAG_VALUES,
  REVALIDATE_SECRET_HEADER,
  type CacheTag,
} from "@/lib/config/cache-tags";
import { env } from "@/lib/env";

// Expire immediately so the admin sees the change on the next request,
// instead of the stale-while-revalidate behaviour of the "max" profile.
const EXPIRE_NOW = { expire: 0 };

const json = (status: number, body: Record<string, unknown>): NextResponse =>
  NextResponse.json(body, { status });

function isValidSecret(received: string | null, expected: string): boolean {
  if (!received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function isCacheTag(value: unknown): value is CacheTag {
  return typeof value === "string" && (CACHE_TAG_VALUES as readonly string[]).includes(value);
}

async function readTag(request: NextRequest): Promise<unknown> {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null ? (body as { tag?: unknown }).tag : undefined;
  } catch {
    return undefined;
  }
}

/**
 * On-demand ISR revalidation, called by the Oliveto API after content changes.
 * The secret travels in a header (never in the query string) and only tags in
 * CACHE_TAGS are accepted.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!env.REVALIDATE_SECRET) {
    return json(503, { error: "Revalidation is not configured" });
  }
  if (!isValidSecret(request.headers.get(REVALIDATE_SECRET_HEADER), env.REVALIDATE_SECRET)) {
    return json(401, { error: "Invalid secret" });
  }

  const tag = await readTag(request);
  if (!isCacheTag(tag)) {
    return json(400, { error: "Unknown tag" });
  }

  revalidateTag(tag, EXPIRE_NOW);
  return json(200, { revalidated: true, tag });
}
