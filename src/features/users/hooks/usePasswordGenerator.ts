import { useState } from "react";
import { useWatch, type Control, type UseFormSetValue } from "react-hook-form";
import { generateStrongPassword } from "@/lib/utils/generate-password";

interface PasswordFields {
  password: string;
  confirmPassword: string;
}

/**
 * Fills `password` and `confirmPassword` with a strong random password and
 * exposes it for display. Once the admin edits the field by hand the generated
 * value is no longer what will be saved, so it stops being shown.
 */
export function usePasswordGenerator<T extends PasswordFields>(
  control: Control<T>,
  setValue: UseFormSetValue<T>
) {
  // react-hook-form's path typing cannot narrow a generic T; the constraint guarantees the fields exist.
  const typedControl = control as unknown as Control<PasswordFields>;
  const typedSetValue = setValue as unknown as UseFormSetValue<PasswordFields>;
  const [generated, setGenerated] = useState<string | null>(null);
  const currentPassword = useWatch({ control: typedControl, name: "password" });

  const generate = (): void => {
    const password = generateStrongPassword();
    const options = { shouldValidate: true, shouldDirty: true };
    typedSetValue("password", password, options);
    typedSetValue("confirmPassword", password, options);
    setGenerated(password);
  };

  return {
    generate,
    generatedPassword: generated !== null && generated === currentPassword ? generated : null,
  };
}
