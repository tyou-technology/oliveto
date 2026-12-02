import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import { QUERY_CONFIG } from "@/lib/config/query";
import { QUERY_KEYS } from "@/lib/config/query-keys";
import { USERS_ADMIN, USERS_LIST_LIMIT } from "@/lib/constants/users";
import type { Role, User } from "@/lib/types/api.types";
import type { CreateUserPayload, UpdateUserPayload, UserListFilters } from "@/lib/types/user";
import { getFriendlyErrorMessage } from "@/lib/utils/error-handler";
import { usersService } from "@/services/users.service";

const EMPTY_USERS: User[] = [];
const LIST_FILTERS: UserListFilters = { page: 1, limit: USERS_LIST_LIMIT };

export interface UpdateUserVariables {
  id: string;
  /** Only the fields that changed; omitted when nothing in the profile changed. */
  profile?: UpdateUserPayload;
  /** New role, only when it changed. */
  role?: Role;
}

interface ChangePasswordVariables {
  id: string;
  password: string;
}

const showError = (error: unknown): void => {
  toast.error(getFriendlyErrorMessage(error));
};

/** Admin list of users plus create / update / change-password mutations. */
export function useUsers() {
  const queryClient = useQueryClient();
  const invalidate = (): void => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS.ALL });
    // The current user may have edited their own profile.
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH.ME });
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.USERS.LIST(LIST_FILTERS),
    queryFn: () => usersService.list(LIST_FILTERS),
    staleTime: QUERY_CONFIG.DEFAULT_STALE_TIME,
  });

  const createUser = useMutation({
    mutationFn: (payload: CreateUserPayload) => usersService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success(USERS_ADMIN.TOASTS.CREATED);
    },
    onError: showError,
  });

  const updateUser = useMutation({
    mutationFn: async ({ id, profile, role }: UpdateUserVariables): Promise<void> => {
      if (profile) await usersService.update(id, profile);
      if (role) await usersService.changeRole(id, role);
    },
    onSuccess: () => toast.success(USERS_ADMIN.TOASTS.UPDATED),
    onError: showError,
    // A partial success (profile saved, role refused) must still refresh the list.
    onSettled: invalidate,
  });

  const changePassword = useMutation({
    mutationFn: ({ id, password }: ChangePasswordVariables) =>
      usersService.changePassword(id, { password }),
    onSuccess: () => toast.success(USERS_ADMIN.TOASTS.PASSWORD_CHANGED),
    onError: showError,
  });

  return useMemo(
    () => ({
      users: data?.data ?? EMPTY_USERS,
      isLoading,
      isError,
      createUser,
      updateUser,
      changePassword,
    }),
    [data, isLoading, isError, createUser, updateUser, changePassword]
  );
}
