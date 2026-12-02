import type { Role } from "@/lib/types/api.types";

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
  /** Photo file; the request goes as multipart when present. */
  avatar?: File;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  /** New photo; the request goes as multipart when present. */
  avatar?: File;
  /** Deletes the current photo. */
  removeAvatar?: boolean;
}

export interface ChangeUserPasswordPayload {
  password: string;
}

export interface UserListFilters {
  page: number;
  limit: number;
}
