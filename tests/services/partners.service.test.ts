import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { CACHE_TAGS } from "@/lib/config/cache-tags";
import { partnersService, toPartnerFormData } from "@/services/partners.service";

const partner = {
  id: "p1",
  name: "Sucatão",
  logoUrl: "https://api.example.com/api/uploads/partners/a.webp",
  linkUrl: "https://wa.me/5543999999999",
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("partnersService.getPublicActive", () => {
  it("fetches /partners/active tagged for ISR revalidation", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [partner], _links: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(partnersService.getPublicActive()).resolves.toEqual([partner]);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/partners\/active$/);
    expect(init.next.tags).toEqual([CACHE_TAGS.PARTNERS]);
    expect(init.next.revalidate).toBeGreaterThan(0);
  });

  it("returns [] instead of throwing when the API is unreachable (build-time safety)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(partnersService.getPublicActive()).resolves.toEqual([]);
  });

  it("returns [] on a non-OK response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(partnersService.getPublicActive()).resolves.toEqual([]);
  });
});

describe("toPartnerFormData", () => {
  it("sends only defined fields, stringifying numbers and booleans", () => {
    const logo = new File(["x"], "logo.png", { type: "image/png" });
    const form = toPartnerFormData({ name: "Sucatão", displayOrder: 0, isActive: false, logo });

    expect(form.get("name")).toBe("Sucatão");
    expect(form.get("displayOrder")).toBe("0");
    expect(form.get("isActive")).toBe("false");
    expect(form.get("logo")).toBeInstanceOf(File);
    expect(form.has("linkUrl")).toBe(false);
  });
});

describe("partnersService admin calls", () => {
  it("creates with a multipart body (not JSON-serialized)", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({ data: { data: partner } });

    await partnersService.create({ name: "Sucatão", linkUrl: partner.linkUrl });

    const [path, body, config] = post.mock.calls[0];
    expect(path).toBe("/partners");
    expect(body).toBeInstanceOf(FormData);
    expect(config?.headers).toMatchObject({ "Content-Type": "multipart/form-data" });
  });

  it("updates partially via PATCH /partners/:id", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({ data: { data: partner } });

    await partnersService.update("p1", { isActive: false });

    const [path, body] = patch.mock.calls[0];
    expect(path).toBe("/partners/p1");
    expect([...(body as FormData).keys()]).toEqual(["isActive"]);
  });

  it("unwraps the list envelope", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { data: [partner] } });
    await expect(partnersService.list()).resolves.toEqual([partner]);
  });
});
