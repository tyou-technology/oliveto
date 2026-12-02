import { describe, expect, it } from "vitest";
import {
  createUserSchema,
  passwordChangeSchema,
  USER_FORM_DEFAULTS,
} from "@/features/users/schemas/user.schema";
import { USERS_ADMIN } from "@/lib/constants/users";
import { Role } from "@/lib/types/api.types";

const { ERRORS } = USERS_ADMIN;

const valid = {
  ...USER_FORM_DEFAULTS,
  name: "Maria Souza",
  email: "maria@example.com",
  role: Role.ADMIN,
  password: "segura123",
  confirmPassword: "segura123",
};

const messagesOf = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.success ? [] : result.error!.issues.map((issue) => issue.message);

describe("createUserSchema", () => {
  it("accepts a valid new user", () => {
    expect(createUserSchema("create").safeParse(valid).success).toBe(true);
  });

  it("requires a password of minimum length on create", () => {
    const result = createUserSchema("create").safeParse({ ...valid, password: "123", confirmPassword: "123" });
    expect(messagesOf(result)).toContain(ERRORS.PASSWORD_MIN);
  });

  it("rejects a mismatched confirmation on create", () => {
    const result = createUserSchema("create").safeParse({ ...valid, confirmPassword: "outra-senha" });
    expect(messagesOf(result)).toContain(ERRORS.PASSWORD_MISMATCH);
  });

  it("ignores the password fields on edit", () => {
    const result = createUserSchema("edit").safeParse({ ...valid, password: "", confirmPassword: "" });
    expect(result.success).toBe(true);
  });

  const fileOf = (type: string, bytes = 10) => new File([new Uint8Array(bytes)], "foto", { type });

  it.each(["image/png", "image/jpeg", "image/webp"])("accepts a %s photo", (type) => {
    expect(createUserSchema("edit").safeParse({ ...valid, avatar: fileOf(type) }).success).toBe(true);
  });

  it.each(["image/svg+xml", "image/gif", "application/pdf"])("rejects a %s photo", (type) => {
    expect(messagesOf(createUserSchema("edit").safeParse({ ...valid, avatar: fileOf(type) }))).toContain(
      ERRORS.AVATAR_TYPE
    );
  });

  it("rejects a photo over 2 MB", () => {
    const big = fileOf("image/png", 2 * 1024 * 1024 + 1);
    expect(messagesOf(createUserSchema("edit").safeParse({ ...valid, avatar: big }))).toContain(
      ERRORS.AVATAR_SIZE
    );
  });

  it("accepts no photo", () => {
    expect(createUserSchema("edit").safeParse({ ...valid, avatar: undefined }).success).toBe(true);
  });

  it("rejects an invalid e-mail", () => {
    expect(messagesOf(createUserSchema("edit").safeParse({ ...valid, email: "maria" }))).toContain(
      ERRORS.EMAIL_INVALID
    );
  });
});

describe("passwordChangeSchema", () => {
  it("requires matching passwords", () => {
    const result = passwordChangeSchema.safeParse({ password: "segura123", confirmPassword: "segura124" });
    expect(messagesOf(result)).toContain(ERRORS.PASSWORD_MISMATCH);
  });
});
