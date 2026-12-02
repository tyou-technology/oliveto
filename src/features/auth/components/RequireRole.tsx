"use client";

import { ShieldAlert } from "lucide-react";
import { isRoleAtLeast } from "@/lib/auth/roles";
import type { Role, User } from "@/lib/types/api.types";
import { useAuthStore } from "@/store/auth.store";

interface RequireRoleProps {
  minimum: Role;
  title: string;
  description: string;
  /** Rendered with the signed-in user once their role is high enough. */
  children: (user: User) => React.ReactNode;
}

/**
 * Hides a dashboard page from users below `minimum`. Runs inside AuthGuard, so
 * the session is already loaded. The API enforces the same rule; this only
 * avoids showing a page whose every request would return 403.
 */
export function RequireRole({ minimum, title, description, children }: RequireRoleProps) {
  const user = useAuthStore((state) => state.user);

  if (!user) return null;

  if (!isRoleAtLeast(user.role, minimum)) {
    return (
      <div role="alert" className="mx-auto mt-16 max-w-md space-y-3 rounded-2xl border border-white/10 bg-surface p-8 text-center">
        <ShieldAlert className="mx-auto size-10 text-primary" />
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        <p className="text-neutral-400">{description}</p>
      </div>
    );
  }

  return <>{children(user)}</>;
}
