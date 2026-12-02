import { Role } from "@/lib/types/api.types";

/**
 * Mirror of the API role hierarchy (oliveto_cont `role-hierarchy.util.ts` and
 * `user-access.policy.ts`). The API is the source of truth and returns 403 on
 * any violation; these helpers only drive what the UI enables.
 */
export const ROLE_RANK: Readonly<Record<Role, number>> = {
  [Role.USER]: 0,
  [Role.EDITOR]: 1,
  [Role.ADMIN]: 2,
  [Role.SUPER_ADMIN]: 3,
};

/** Roles from highest to lowest, for selects and listings. */
export const ROLES_BY_RANK: readonly Role[] = [Role.SUPER_ADMIN, Role.ADMIN, Role.EDITOR, Role.USER];

export interface RoleSubject {
  id: string;
  role: Role;
}

export function isRoleAtLeast(role: Role | undefined, minimum: Role): boolean {
  return role !== undefined && ROLE_RANK[role] >= ROLE_RANK[minimum];
}

/** Edit profile data or change role: target must not be ranked above the actor. */
export function canManageUser(actor: RoleSubject, target: RoleSubject): boolean {
  return ROLE_RANK[actor.role] >= ROLE_RANK[target.role];
}

/** Nobody changes their own role. */
export function canChangeRole(actor: RoleSubject, target: RoleSubject): boolean {
  return actor.id !== target.id && canManageUser(actor, target);
}

/** SUPER_ADMIN: anyone. Others: themselves and users ranked strictly below them. */
export function canChangePassword(actor: RoleSubject, target: RoleSubject): boolean {
  return (
    actor.id === target.id ||
    actor.role === Role.SUPER_ADMIN ||
    ROLE_RANK[actor.role] > ROLE_RANK[target.role]
  );
}

/** Roles the actor may grant (never above their own). */
export function getAssignableRoles(actorRole: Role): Role[] {
  return ROLES_BY_RANK.filter((role) => ROLE_RANK[role] <= ROLE_RANK[actorRole]);
}
