import { afterEach, describe, expect, it, vi } from "vitest";
import { passwordChangeSchema } from "@/features/users/schemas/user.schema";
import { GENERATED_PASSWORD_LENGTH, generateStrongPassword } from "@/lib/utils/generate-password";

describe("generateStrongPassword", () => {
  afterEach(() => vi.restoreAllMocks());

  it("has the default length and every character class", () => {
    for (let run = 0; run < 50; run++) {
      const password = generateStrongPassword();
      expect(password).toHaveLength(GENERATED_PASSWORD_LENGTH);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[^A-Za-z0-9]/);
    }
  });

  it("passes the form password schema", () => {
    const password = generateStrongPassword();
    expect(passwordChangeSchema.safeParse({ password, confirmPassword: password }).success).toBe(true);
  });

  it("uses crypto.getRandomValues, not Math.random", () => {
    const cryptoSpy = vi.spyOn(crypto, "getRandomValues");
    const mathSpy = vi.spyOn(Math, "random");

    generateStrongPassword();

    expect(cryptoSpy).toHaveBeenCalled();
    expect(mathSpy).not.toHaveBeenCalled();
  });

  it("does not repeat passwords", () => {
    const passwords = new Set(Array.from({ length: 200 }, () => generateStrongPassword()));
    expect(passwords.size).toBe(200);
  });

  it("honours a custom length and rejects one too short for all classes", () => {
    expect(generateStrongPassword(32)).toHaveLength(32);
    expect(() => generateStrongPassword(3)).toThrow(RangeError);
  });
});
