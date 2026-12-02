import { describe, expect, it } from "vitest";
import type { UserFormValues } from "@/features/users/schemas/user.schema";
import { toUpdateVariables } from "@/features/users/utils/to-update-variables";
import { Role, type User } from "@/lib/types/api.types";

const user: User = {
  id: "u1",
  name: "Maria",
  email: "maria@example.com",
  role: Role.EDITOR,
  avatarUrl: "https://cdn.example.com/m.png",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const formOf = (overrides: Partial<UserFormValues> = {}): UserFormValues => ({
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: undefined,
  removeAvatar: false,
  password: "",
  confirmPassword: "",
  ...overrides,
});

const photo = new File(["x"], "foto.png", { type: "image/png" });

describe("toUpdateVariables", () => {
  it("sends nothing when nothing changed", () => {
    expect(toUpdateVariables(user, formOf())).toEqual({ id: "u1", profile: undefined, role: undefined });
  });

  it("sends only the changed profile fields", () => {
    expect(toUpdateVariables(user, formOf({ name: " Maria Souza " })).profile).toEqual({ name: "Maria Souza" });
  });

  it("sends a newly chosen photo", () => {
    expect(toUpdateVariables(user, formOf({ avatar: photo })).profile).toEqual({ avatar: photo });
  });

  it("asks to remove the current photo", () => {
    expect(toUpdateVariables(user, formOf({ removeAvatar: true })).profile).toEqual({ removeAvatar: true });
  });

  it("does not send a removal when the user has no photo", () => {
    const noPhoto = { ...user, avatarUrl: null };
    expect(toUpdateVariables(noPhoto, formOf({ removeAvatar: true })).profile).toBeUndefined();
  });

  it("prefers a new photo over a removal", () => {
    expect(toUpdateVariables(user, formOf({ avatar: photo, removeAvatar: true })).profile).toEqual({
      avatar: photo,
    });
  });

  it("sends the role separately when it changed", () => {
    const result = toUpdateVariables(user, { ...formOf(), role: Role.ADMIN });
    expect(result).toEqual({ id: "u1", profile: undefined, role: Role.ADMIN });
  });
});
