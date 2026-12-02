import { describe, expect, it } from "vitest";
import { createPartnerSchema, isHttpUrl } from "@/features/partners/schemas/partner.schema";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";

const { ERRORS } = PARTNERS_ADMIN;

const png = (bytes = 10) => new File([new Uint8Array(bytes)], "logo.png", { type: "image/png" });

const base = {
  name: "Sucatão",
  linkUrl: "https://wa.me/5543999999999",
  displayOrder: 0,
  isActive: true,
};

const messagesFor = (mode: "create" | "edit", values: Record<string, unknown>) => {
  const result = createPartnerSchema(mode).safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe("isHttpUrl", () => {
  it.each(["https://sucatao.com.br", "https://wa.me/5543999999999", "http://instagram.com/x"])(
    "accepts %s",
    (url) => expect(isHttpUrl(url)).toBe(true)
  );

  it.each(["javascript:alert(1)", "data:text/html,x", "wa.me/5543", "ftp://x.com", ""])(
    "rejects %s",
    (url) => expect(isHttpUrl(url)).toBe(false)
  );
});

describe("createPartnerSchema", () => {
  it("accepts a valid partner with a PNG logo on create", () => {
    expect(messagesFor("create", { ...base, logo: png() })).toEqual([]);
  });

  it("requires the logo on create but not on edit", () => {
    expect(messagesFor("create", base)).toContain(ERRORS.LOGO_REQUIRED);
    expect(messagesFor("edit", base)).toEqual([]);
  });

  it("rejects SVG and other non-allowed types", () => {
    const svg = new File(["<svg/>"], "logo.svg", { type: "image/svg+xml" });
    expect(messagesFor("create", { ...base, logo: svg })).toContain(ERRORS.LOGO_TYPE);
  });

  it("rejects logos above 2 MB", () => {
    expect(messagesFor("create", { ...base, logo: png(2 * 1024 * 1024 + 1) })).toContain(
      ERRORS.LOGO_SIZE
    );
  });

  it("rejects unsafe links and short names", () => {
    const messages = messagesFor("edit", { ...base, name: "A", linkUrl: "javascript:alert(1)" });
    expect(messages).toEqual(expect.arrayContaining([ERRORS.NAME_MIN, ERRORS.LINK_INVALID]));
  });

  it("rejects a negative or empty display order", () => {
    expect(messagesFor("edit", { ...base, displayOrder: -1 })).toContain(ERRORS.ORDER_INVALID);
    expect(messagesFor("edit", { ...base, displayOrder: Number.NaN })).toContain(
      ERRORS.ORDER_INVALID
    );
  });
});
