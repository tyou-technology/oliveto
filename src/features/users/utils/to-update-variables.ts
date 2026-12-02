import type { UpdateUserVariables } from "@/features/users/hooks/useUsers";
import type { UserFormValues } from "@/features/users/schemas/user.schema";
import type { User } from "@/lib/types/api.types";
import type { UpdateUserPayload } from "@/lib/types/user";

/**
 * Diffs the edit form against the stored user so only what changed is sent:
 * profile fields go to `PATCH /users/:id`, the role to `PATCH /users/:id/role`.
 * A new photo wins over a removal; a removal is only sent when there is a photo.
 */
export function toUpdateVariables(user: User, values: UserFormValues): UpdateUserVariables {
  const profile: UpdateUserPayload = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (name !== user.name) profile.name = name;
  if (email !== user.email) profile.email = email;
  if (values.avatar) profile.avatar = values.avatar;
  else if (values.removeAvatar && user.avatarUrl) profile.removeAvatar = true;

  return {
    id: user.id,
    profile: Object.keys(profile).length > 0 ? profile : undefined,
    role: values.role !== user.role ? values.role : undefined,
  };
}
