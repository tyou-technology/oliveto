import { describe, expect, it } from "vitest";
import {
  canChangePassword,
  canChangeRole,
  canManageUser,
  getAssignableRoles,
  isRoleAtLeast,
} from "@/lib/auth/roles";
import { Role } from "@/lib/types/api.types";

const { SUPER_ADMIN, ADMIN, EDITOR, USER } = Role;
const actor = (role: Role) => ({ id: "actor", role });
const target = (role: Role) => ({ id: "target", role });

describe("roles", () => {
  it.each([
    [SUPER_ADMIN, ADMIN, true],
    [ADMIN, ADMIN, true],
    [EDITOR, ADMIN, false],
    [undefined, USER, false],
  ])("isRoleAtLeast(%s, %s) = %s", (role, minimum, expected) => {
    expect(isRoleAtLeast(role, minimum)).toBe(expected);
  });

  it.each([
    [ADMIN, SUPER_ADMIN, false],
    [ADMIN, ADMIN, true],
    [SUPER_ADMIN, SUPER_ADMIN, true],
  ])("canManageUser(%s → %s) = %s", (a, t, expected) => {
    expect(canManageUser(actor(a), target(t))).toBe(expected);
  });

  it("nobody changes their own role", () => {
    const self = { id: "same", role: SUPER_ADMIN };
    expect(canChangeRole(self, self)).toBe(false);
    expect(canChangeRole(actor(SUPER_ADMIN), target(ADMIN))).toBe(true);
  });

  it.each([
    [SUPER_ADMIN, SUPER_ADMIN, true],
    [SUPER_ADMIN, ADMIN, true],
    [ADMIN, SUPER_ADMIN, false],
    [ADMIN, ADMIN, false],
    [ADMIN, EDITOR, true],
    [ADMIN, USER, true],
  ])("canChangePassword(%s → %s) = %s", (a, t, expected) => {
    expect(canChangePassword(actor(a), target(t))).toBe(expected);
  });

  it("an ADMIN can change their own password", () => {
    const self = { id: "same", role: ADMIN };
    expect(canChangePassword(self, self)).toBe(true);
  });

  it("only offers roles up to the actor's own", () => {
    expect(getAssignableRoles(ADMIN)).toEqual([ADMIN, EDITOR, USER]);
    expect(getAssignableRoles(SUPER_ADMIN)).toEqual([SUPER_ADMIN, ADMIN, EDITOR, USER]);
  });
});
