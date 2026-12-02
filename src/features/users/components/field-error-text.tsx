import type { FieldError } from "react-hook-form";

export const FORM_INPUT_CLASSES =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 placeholder:text-neutral-600 transition-colors focus:border-primary/50 focus:outline-none aria-[invalid=true]:border-red-500/60";

export function FieldErrorText({ id, error }: { id: string; error?: FieldError }) {
  if (!error?.message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-500">
      {error.message}
    </p>
  );
}
