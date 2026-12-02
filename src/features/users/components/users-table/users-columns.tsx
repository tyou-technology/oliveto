"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { KeyRound, Pencil } from "lucide-react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { DataTableColumnHeader } from "@/components/organisms/data-table/data-table-column-header";
import { canChangePassword, canManageUser, type RoleSubject } from "@/lib/auth/roles";
import { ROLE_LABELS, USERS_ADMIN } from "@/lib/constants/users";
import { Role, type User } from "@/lib/types/api.types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { UserAvatar } from "@/components/atoms/user-avatar";

const { COLUMNS, ACTIONS } = USERS_ADMIN;
const DATE_FORMAT = "dd MMM yyyy";

const ROLE_BADGE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  [Role.SUPER_ADMIN]: "default",
  [Role.ADMIN]: "secondary",
  [Role.EDITOR]: "outline",
  [Role.USER]: "outline",
};

interface UsersColumnsProps {
  actor: RoleSubject;
  onEdit: (user: User) => void;
  onChangePassword: (user: User) => void;
}

export const getUsersColumns = ({
  actor,
  onEdit,
  onChangePassword,
}: UsersColumnsProps): ColumnDef<User>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title={COLUMNS.USER} />,
    cell: ({ row }) => {
      const user = row.original;
      return (
        <div className="flex items-center gap-3">
          <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
          <span className="font-medium text-white">
            {user.name}
            {user.id === actor.id && <span className="ml-2 text-xs text-neutral-500">({USERS_ADMIN.YOU})</span>}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "email",
    header: ({ column }) => <DataTableColumnHeader column={column} title={COLUMNS.EMAIL} />,
    cell: ({ row }) => <span className="text-neutral-400">{row.original.email}</span>,
  },
  {
    accessorKey: "role",
    header: COLUMNS.ROLE,
    cell: ({ row }) => (
      <Badge variant={ROLE_BADGE_VARIANT[row.original.role]}>{ROLE_LABELS[row.original.role]}</Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => <DataTableColumnHeader column={column} title={COLUMNS.CREATED_AT} />,
    cell: ({ row }) => <span className="text-neutral-400">{format(new Date(row.original.createdAt), DATE_FORMAT, { locale: ptBR })}</span>,
  },
  {
    id: "actions",
    header: COLUMNS.ACTIONS,
    cell: ({ row }) => {
      const user = row.original;
      const canEdit = canManageUser(actor, user);
      const canPassword = canChangePassword(actor, user);
      const editLabel = canEdit ? `${ACTIONS.EDIT} ${user.name}` : ACTIONS.NO_PERMISSION;
      const passwordLabel = canPassword ? `${ACTIONS.CHANGE_PASSWORD} de ${user.name}` : ACTIONS.NO_PERMISSION;
      return (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={editLabel}
            title={editLabel}
            disabled={!canEdit}
            onClick={() => onEdit(user)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={passwordLabel}
            title={passwordLabel}
            disabled={!canPassword}
            onClick={() => onChangePassword(user)}
          >
            <KeyRound />
          </Button>
        </div>
      );
    },
  },
];
