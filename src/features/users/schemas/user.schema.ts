import { z } from "zod";
import { USER_AVATAR_RULES, USER_FIELD_LIMITS, USERS_ADMIN } from "@/lib/constants/users";
import { Role } from "@/lib/types/api.types";

const { ERRORS } = USERS_ADMIN;

export type UserFormMode = "create" | "edit";

/** Fast feedback only: the API re-checks the real image format from the bytes. */
const avatarFileSchema = z
  .custom<File>((value) => typeof File !== "undefined" && value instanceof File)
  .refine((file) => USER_AVATAR_RULES.ACCEPTED_TYPES.includes(file.type), ERRORS.AVATAR_TYPE)
  .refine((file) => file.size <= USER_AVATAR_RULES.MAX_BYTES, ERRORS.AVATAR_SIZE);

const passwordSchema = z.string().min(USER_FIELD_LIMITS.PASSWORD_MIN, ERRORS.PASSWORD_MIN);

/** New password + confirmation, shared by the create form and the password dialog. */
export const passwordChangeSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: ERRORS.PASSWORD_MISMATCH,
  });

export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>;

export const PASSWORD_CHANGE_DEFAULTS: PasswordChangeValues = { password: "", confirmPassword: "" };

/**
 * Client-side mirror of the API rules, for fast feedback only. In edit mode the
 * password fields are not shown and are ignored.
 */
export function createUserSchema(mode: UserFormMode) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(USER_FIELD_LIMITS.NAME_MIN, ERRORS.NAME_MIN)
        .max(USER_FIELD_LIMITS.NAME_MAX, ERRORS.NAME_MAX),
      email: z.string().trim().email(ERRORS.EMAIL_INVALID),
      role: z.nativeEnum(Role, { errorMap: () => ({ message: ERRORS.ROLE_REQUIRED }) }),
      /** New photo to upload. */
      avatar: avatarFileSchema.optional(),
      /** Drop the current photo (ignored when a new one is chosen). */
      removeAvatar: z.boolean(),
      password: z.string(),
      confirmPassword: z.string(),
    })
    .superRefine((values, ctx) => {
      if (mode === "edit") return;
      const result = passwordChangeSchema.safeParse(values);
      if (result.success) return;
      for (const issue of result.error.issues) ctx.addIssue(issue);
    });
}

export type UserFormValues = z.infer<ReturnType<typeof createUserSchema>>;

export const USER_FORM_DEFAULTS: UserFormValues = {
  name: "",
  email: "",
  role: Role.EDITOR,
  avatar: undefined,
  removeAvatar: false,
  password: "",
  confirmPassword: "",
};
