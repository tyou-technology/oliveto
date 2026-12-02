import { Copy, Wand2 } from "lucide-react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { toast } from "sonner";
import { FieldErrorText, FORM_INPUT_CLASSES } from "@/features/users/components/field-error-text";
import { USERS_ADMIN } from "@/lib/constants/users";

const { FIELDS, GENERATOR } = USERS_ADMIN;

interface UserPasswordFieldsProps {
  idPrefix: string;
  passwordLabel: string;
  passwordProps: UseFormRegisterReturn;
  confirmProps: UseFormRegisterReturn;
  errors: { password?: FieldError; confirmPassword?: FieldError };
  /** Fills both fields with a strong random password. */
  onGenerate: () => void;
  /** Shown in clear text (with a copy button) while the fields still hold it. */
  generatedPassword: string | null;
}

const copyPassword = async (password: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(password);
    toast.success(GENERATOR.COPIED);
  } catch {
    toast.error(GENERATOR.COPY_ERROR);
  }
};

/** Password + confirmation inputs with a generator, shared by the create form and the password dialog. */
export function UserPasswordFields({
  idPrefix,
  passwordLabel,
  passwordProps,
  confirmProps,
  errors,
  onGenerate,
  generatedPassword,
}: UserPasswordFieldsProps) {
  const passwordId = `${idPrefix}-password`;
  const confirmId = `${idPrefix}-password-confirm`;
  const generatedId = `${idPrefix}-password-generated`;
  return (
    <div className="space-y-4">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={passwordId} className="mb-3 block text-sm text-neutral-400">{passwordLabel}</label>
          <input id={passwordId} type="password" autoComplete="new-password"
            aria-invalid={Boolean(errors.password)} aria-describedby={`${passwordId}-hint ${passwordId}-error`}
            className={FORM_INPUT_CLASSES} {...passwordProps} />
          <p id={`${passwordId}-hint`} className="mt-2 text-xs text-neutral-500">{FIELDS.PASSWORD_HINT}</p>
          <FieldErrorText id={`${passwordId}-error`} error={errors.password} />
        </div>
        <div>
          <label htmlFor={confirmId} className="mb-3 block text-sm text-neutral-400">{FIELDS.PASSWORD_CONFIRM}</label>
          <input id={confirmId} type="password" autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={`${confirmId}-error`}
            className={FORM_INPUT_CLASSES} {...confirmProps} />
          <FieldErrorText id={`${confirmId}-error`} error={errors.confirmPassword} />
        </div>
      </div>

      <button type="button" onClick={onGenerate} aria-label={GENERATOR.GENERATE_ARIA}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white transition-colors hover:bg-white/10">
        <Wand2 className="size-4 text-primary" aria-hidden="true" />
        {GENERATOR.GENERATE}
      </button>

      {generatedPassword && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4" aria-live="polite">
          <p id={`${generatedId}-label`} className="mb-2 text-sm text-neutral-400">{GENERATOR.GENERATED}</p>
          <div className="flex items-center gap-3">
            <code id={generatedId} aria-labelledby={`${generatedId}-label`}
              className="flex-1 select-all break-all rounded-lg bg-black/40 px-3 py-2 font-mono text-base text-white">
              {generatedPassword}
            </code>
            <button type="button" onClick={() => copyPassword(generatedPassword)} aria-label={GENERATOR.COPY_ARIA}
              className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-primary/90">
              <Copy className="size-4" aria-hidden="true" />
              {GENERATOR.COPY}
            </button>
          </div>
          <p className="mt-2 text-xs text-neutral-500">{GENERATOR.HINT}</p>
        </div>
      )}
    </div>
  );
}
