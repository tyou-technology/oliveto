"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/atoms/dialog";
import {
  PASSWORD_CHANGE_DEFAULTS,
  passwordChangeSchema,
  type PasswordChangeValues,
} from "@/features/users/schemas/user.schema";
import { usePasswordGenerator } from "@/features/users/hooks/usePasswordGenerator";
import { USERS_ADMIN } from "@/lib/constants/users";
import type { User } from "@/lib/types/api.types";
import { UserPasswordFields } from "./user-form/user-password-fields";

const { PASSWORD_DIALOG, FIELDS } = USERS_ADMIN;

interface UserPasswordDialogProps {
  user: User | null;
  isSelf: boolean;
  isPending: boolean;
  onConfirm: (password: string) => void;
  onClose: () => void;
}

export function UserPasswordDialog({ user, isSelf, isPending, onConfirm, onClose }: UserPasswordDialogProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: PASSWORD_CHANGE_DEFAULTS,
  });
  const { generate, generatedPassword } = usePasswordGenerator(control, setValue);

  const close = (): void => {
    reset(PASSWORD_CHANGE_DEFAULTS);
    onClose();
  };

  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && close()}>
      <DialogContent className="border-white/10 bg-surface text-white sm:max-w-xl">
        <form onSubmit={handleSubmit((values) => onConfirm(values.password))} noValidate className="space-y-6">
          <DialogHeader>
            <DialogTitle>
              {PASSWORD_DIALOG.TITLE} <span className="text-primary">{user?.name}</span>
            </DialogTitle>
            <DialogDescription className="text-neutral-400">
              {isSelf ? PASSWORD_DIALOG.OWN_DESCRIPTION : PASSWORD_DIALOG.DESCRIPTION}
            </DialogDescription>
          </DialogHeader>

          <UserPasswordFields
            idPrefix="dialog"
            passwordLabel={FIELDS.PASSWORD_NEW}
            passwordProps={register("password")}
            confirmProps={register("confirmPassword")}
            errors={errors}
            onGenerate={generate}
            generatedPassword={generatedPassword}
          />

          <DialogFooter>
            <button type="button" onClick={close}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-white transition-colors hover:bg-white/10">
              {PASSWORD_DIALOG.CANCEL}
            </button>
            <button type="submit" disabled={isPending}
              className="rounded-xl bg-primary px-4 py-2.5 font-medium text-black transition-colors hover:bg-primary/90 disabled:opacity-50">
              {PASSWORD_DIALOG.CONFIRM}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
