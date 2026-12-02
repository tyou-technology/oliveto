import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { getCsp } from "@/lib/config/csp.mjs";

const imgSrc = (csp: string): string => csp.match(/img-src ([^;]*);/)?.[1] ?? "";

// Admin file inputs (partner logo) preview the chosen image through a blob: object URL.
describe("CSP img-src", () => {
  it.each([true, false])("allows blob: previews (isDev=%s)", (isDev) => {
    expect(imgSrc(getCsp(isDev)).split(" ")).toContain("blob:");
  });

  it("allows the local http API for uploaded images only in dev", () => {
    expect(imgSrc(getCsp(true)).split(" ")).toContain("http://localhost:8080");
    expect(imgSrc(getCsp(false)).split(" ")).not.toContain("http://localhost:8080");
  });

  it("upgrades insecure requests only outside dev", () => {
    expect(getCsp(true)).not.toContain("upgrade-insecure-requests");
    expect(getCsp(false)).toContain("upgrade-insecure-requests");
  });

  it("allows blob: previews in vercel.json too", () => {
    const vercel = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "vercel.json"), "utf-8"));
    const csp = vercel.headers
      .flatMap((entry: { headers: { key: string; value: string }[] }) => entry.headers)
      .find((header: { key: string }) => header.key === "Content-Security-Policy");
    expect(imgSrc(csp.value).split(" ")).toContain("blob:");
  });
});
