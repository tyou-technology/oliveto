// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SECRET = "s".repeat(32);

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }));

const envMock: { REVALIDATE_SECRET?: string } = { REVALIDATE_SECRET: SECRET };
vi.mock("@/lib/env", () => ({ env: envMock }));

const { POST } = await import("@/app/api/revalidate/route");

const call = (body: unknown, secret?: string) =>
  POST(
    new NextRequest("http://localhost:3000/api/revalidate", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(secret ? { "x-revalidate-secret": secret } : {}),
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    revalidateTag.mockClear();
    envMock.REVALIDATE_SECRET = SECRET;
  });

  it("revalidates an allowed tag immediately", async () => {
    const res = await call({ tag: "partners" }, SECRET);

    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("partners", { expire: 0 });
  });

  it("rejects a missing or wrong secret with 401", async () => {
    expect((await call({ tag: "partners" })).status).toBe(401);
    expect((await call({ tag: "partners" }, "x".repeat(32))).status).toBe(401);
    expect((await call({ tag: "partners" }, "short")).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects tags outside the allowlist and malformed bodies with 400", async () => {
    expect((await call({ tag: "users" }, SECRET)).status).toBe(400);
    expect((await call("not json", SECRET)).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("answers 503 when the secret is not configured", async () => {
    envMock.REVALIDATE_SECRET = undefined;
    expect((await call({ tag: "partners" }, SECRET)).status).toBe(503);
  });
});
