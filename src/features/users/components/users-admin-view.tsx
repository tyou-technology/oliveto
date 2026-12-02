"use client";

import { Loader2, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/organisms/data-table/data-table";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useUsers } from "@/features/users/hooks/useUsers";
import type { UserFormValues } from "@/features/users/schemas/user.schema";
import { toUpdateVariables } from "@/features/users/utils/to-update-variables";
import type { RoleSubject } from "@/lib/auth/roles";
import { USERS_ADMIN } from "@/lib/constants/users";
import type { User } from "@/lib/types/api.types";
import { UserForm } from "./user-form/user-form";
import { UserPasswordDialog } from "./user-password-dialog";
import { getUsersColumns } from "./users-table/users-columns";

type View = { mode: "list" } | { mode: "create" } | { mode: "edit"; user: User };

const LIST_VIEW: View = { mode: "list" };

interface UsersAdminViewProps {
  /** The signed-in user; permissions in the table and form are computed from it. */
  actor: RoleSubject;
}

export function UsersAdminView({ actor }: UsersAdminViewProps) {
  const { users, isLoading, isError, createUser, updateUser, changePassword } = useUsers();
  const logout = useLogout();
  const [view, setView] = useState<View>(LIST_VIEW);
  const [passwordTarget, setPasswordTarget] = useState<User | null>(null);

  const columns = useMemo(
    () =>
      getUsersColumns({
        actor,
        onEdit: (user) => setView({ mode: "edit", user }),
        onChangePassword: setPasswordTarget,
      }),
    [actor]
  );

  const backToList = (): void => setView(LIST_VIEW);

  const handleSubmit = (values: UserFormValues): void => {
    if (view.mode === "edit") {
      const variables = toUpdateVariables(view.user, values);
      if (!variables.profile && !variables.role) return backToList();
      updateUser.mutate(variables, { onSuccess: backToList });
      return;
    }
    createUser.mutate(
      {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
        avatar: values.avatar,
      },
      { onSuccess: backToList }
    );
  };

  const handleChangePassword = (password: string): void => {
    if (!passwordTarget) return;
    const isSelf = passwordTarget.id === actor.id;
    changePassword.mutate(
      { id: passwordTarget.id, password },
      {
        onSuccess: () => {
          setPasswordTarget(null);
          // The API ends every session opened before the change, this one included.
          if (isSelf) logout.mutate();
        },
      }
    );
  };

  if (view.mode !== "list") {
    const editing = view.mode === "edit" ? view.user : undefined;
    return (
      <div className="p-4 lg:p-8">
        <UserForm
          key={editing?.id ?? "new"}
          actor={actor}
          initialData={editing}
          isPending={createUser.isPending || updateUser.isPending}
          onSubmit={handleSubmit}
          onCancel={backToList}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">{USERS_ADMIN.TITLE}</h2>
          <p className="text-neutral-400">{USERS_ADMIN.SUBTITLE}</p>
        </div>
        <button
          type="button"
          onClick={() => setView({ mode: "create" })}
          className="flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-medium text-black transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" />
          {USERS_ADMIN.NEW}
        </button>
      </div>

      {isLoading ? (
        <div role="status" className="flex h-64 items-center justify-center gap-3 text-neutral-400">
          <Loader2 className="size-6 animate-spin text-primary" />
          {USERS_ADMIN.LOADING}
        </div>
      ) : isError ? (
        <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-10 text-center text-red-300">
          {USERS_ADMIN.LOAD_ERROR}
        </p>
      ) : users.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-surface p-10 text-center text-neutral-400">
          {USERS_ADMIN.EMPTY}
        </p>
      ) : (
        <DataTable columns={columns} data={users} />
      )}

      <UserPasswordDialog
        key={passwordTarget?.id ?? "closed"}
        user={passwordTarget}
        isSelf={passwordTarget?.id === actor.id}
        isPending={changePassword.isPending}
        onConfirm={handleChangePassword}
        onClose={() => setPasswordTarget(null)}
      />
    </div>
  );
}
