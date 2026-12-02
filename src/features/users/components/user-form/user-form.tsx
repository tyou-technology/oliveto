"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import { useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FieldErrorText, FORM_INPUT_CLASSES } from "@/features/users/components/field-error-text";
import { usePasswordGenerator } from "@/features/users/hooks/usePasswordGenerator";
import {
  createUserSchema,
  USER_FORM_DEFAULTS,
  type UserFormValues,
} from "@/features/users/schemas/user.schema";
import { canChangeRole, getAssignableRoles, type RoleSubject } from "@/lib/auth/roles";
import { ROLE_LABELS, USER_FIELD_LIMITS, USERS_ADMIN } from "@/lib/constants/users";
import type { User } from "@/lib/types/api.types";
import { UserAvatarField } from "./user-avatar-field";
import { UserPasswordFields } from "./user-password-fields";

const { FIELDS } = USERS_ADMIN;

interface UserFormProps {
  actor: RoleSubject;
  initialData?: User;
  isPending: boolean;
  onSubmit: (values: UserFormValues) => void;
  onCancel: () => void;
}

const toFormValues = (user?: User): UserFormValues =>
  user
    ? {
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: undefined,
        removeAvatar: false,
        password: "",
        confirmPassword: "",
      }
    : USER_FORM_DEFAULTS;

export function UserForm({ actor, initialData, isPending, onSubmit, onCancel }: UserFormProps) {
  const isEdit = Boolean(initialData);
  const schema = useMemo(() => createUserSchema(isEdit ? "edit" : "create"), [isEdit]);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(initialData),
  });
  const { generate, generatedPassword } = usePasswordGenerator(control, setValue);
  const [name, removeAvatar] = useWatch({ control, name: ["name", "removeAvatar"] });
  const isBusy = isPending || isSubmitting;

  // The current role always stays selectable so the select shows the real value.
  const roleOptions = useMemo(() => {
    const options = getAssignableRoles(actor.role);
    return initialData && !options.includes(initialData.role) ? [initialData.role, ...options] : options;
  }, [actor.role, initialData]);
  const roleLocked = initialData ? !canChangeRole(actor, initialData) : false;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onCancel}
          aria-label={USERS_ADMIN.BACK}
          className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h2 className="text-xl font-semibold">{isEdit ? USERS_ADMIN.EDIT : USERS_ADMIN.NEW}</h2>
      </div>

      <div className="space-y-6 rounded-2xl border border-white/10 bg-surface p-6">
        <Controller
          control={control}
          name="avatar"
          render={({ field }) => (
            <UserAvatarField
              id="user-avatar"
              name={name || "?"}
              value={field.value}
              currentUrl={initialData?.avatarUrl ?? null}
              removed={removeAvatar}
              error={errors.avatar?.message}
              disabled={isBusy}
              onSelect={(file) => {
                field.onChange(file);
                setValue("removeAvatar", false);
              }}
              onRemove={() => {
                field.onChange(undefined);
                setValue("removeAvatar", true, { shouldDirty: true });
              }}
            />
          )}
        />

        <div>
          <label htmlFor="user-name" className="mb-3 block text-sm text-neutral-400">{FIELDS.NAME}</label>
          <input id="user-name" type="text" autoComplete="off" maxLength={USER_FIELD_LIMITS.NAME_MAX}
            aria-invalid={Boolean(errors.name)} aria-describedby="user-name-error"
            className={FORM_INPUT_CLASSES} {...register("name")} />
          <FieldErrorText id="user-name-error" error={errors.name} />
        </div>

        <div>
          <label htmlFor="user-email" className="mb-3 block text-sm text-neutral-400">{FIELDS.EMAIL}</label>
          <input id="user-email" type="email" inputMode="email" autoComplete="off"
            aria-invalid={Boolean(errors.email)} aria-describedby="user-email-error"
            className={FORM_INPUT_CLASSES} {...register("email")} />
          <FieldErrorText id="user-email-error" error={errors.email} />
        </div>

        <div>
          <label htmlFor="user-role" className="mb-3 block text-sm text-neutral-400">{FIELDS.ROLE}</label>
          <select id="user-role" disabled={roleLocked} aria-invalid={Boolean(errors.role)}
            aria-describedby="user-role-hint user-role-error"
            className={`${FORM_INPUT_CLASSES} disabled:cursor-not-allowed disabled:opacity-60`} {...register("role")}>
            {roleOptions.map((role) => (
              <option key={role} value={role} className="bg-neutral-900">{ROLE_LABELS[role]}</option>
            ))}
          </select>
          {roleLocked && <p id="user-role-hint" className="mt-2 text-xs text-neutral-500">{FIELDS.ROLE_OWN_HINT}</p>}
          <FieldErrorText id="user-role-error" error={errors.role} />
        </div>

        {!isEdit && (
          <UserPasswordFields
            idPrefix="user"
            passwordLabel={FIELDS.PASSWORD}
            passwordProps={register("password")}
            confirmProps={register("confirmPassword")}
            errors={errors}
            onGenerate={generate}
            generatedPassword={generatedPassword}
          />
        )}

        <div className="border-t border-white/10 pt-4">
          <button type="submit" disabled={isBusy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-medium text-black transition-colors hover:bg-primary/90 disabled:opacity-50">
            <Save className="size-4" />
            {isBusy ? USERS_ADMIN.SAVING : USERS_ADMIN.SAVE}
          </button>
        </div>
      </div>
    </form>
  );
}
