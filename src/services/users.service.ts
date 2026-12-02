import { apiClient } from "@/lib/api/client";
import type { ApiListResponse, ApiResponse, Role, User } from "@/lib/types/api.types";
import type {
  ChangeUserPasswordPayload,
  CreateUserPayload,
  UpdateUserPayload,
  UserListFilters,
} from "@/lib/types/user";

const USERS_PATH = "/users";
const userPath = (id: string): string => `${USERS_PATH}/${encodeURIComponent(id)}`;

// The shared axios instance defaults to JSON, which would serialize FormData
// and drop the file. Declaring multipart keeps it intact; the browser then
// sets the boundary itself.
const MULTIPART_CONFIG = { headers: { "Content-Type": "multipart/form-data" } };

type UserWritePayload = CreateUserPayload | UpdateUserPayload;

/** Multipart body with only the defined fields, so PATCH stays partial. */
export function toUserFormData(payload: UserWritePayload): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) continue;
    form.append(key, value instanceof File ? value : String(value));
  }
  return form;
}

/** JSON unless a photo is attached (the API accepts both). */
const toRequest = (payload: UserWritePayload) =>
  payload.avatar
    ? ([toUserFormData(payload), MULTIPART_CONFIG] as const)
    : ([payload, undefined] as const);

export const usersService = {
  list: async (filters: UserListFilters): Promise<ApiListResponse<User>> => {
    const response = await apiClient.get<ApiListResponse<User>>(USERS_PATH, { params: filters });
    return response.data;
  },

  create: async (payload: CreateUserPayload): Promise<User> => {
    const response = await apiClient.post<ApiResponse<User>>(USERS_PATH, ...toRequest(payload));
    return response.data.data;
  },

  update: async (id: string, payload: UpdateUserPayload): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>(userPath(id), ...toRequest(payload));
    return response.data.data;
  },

  changeRole: async (id: string, role: Role): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>(`${userPath(id)}/role`, { role });
    return response.data.data;
  },

  changePassword: async (id: string, payload: ChangeUserPasswordPayload): Promise<void> => {
    await apiClient.patch(`${userPath(id)}/password`, payload);
  },
};
