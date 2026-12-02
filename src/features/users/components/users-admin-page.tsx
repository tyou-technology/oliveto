"use client";

import { RequireRole } from "@/features/auth/components/RequireRole";
import { USERS_ADMIN } from "@/lib/constants/users";
import { Role } from "@/lib/types/api.types";
import { UsersAdminView } from "./users-admin-view";

/** Users panel, only for ADMIN and above. */
export function UsersAdminPage() {
  return (
    <RequireRole
      minimum={Role.ADMIN}
      title={USERS_ADMIN.RESTRICTED.TITLE}
      description={USERS_ADMIN.RESTRICTED.DESCRIPTION}
    >
      {(user) => <UsersAdminView actor={{ id: user.id, role: user.role }} />}
    </RequireRole>
  );
}
