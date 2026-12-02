"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import { useMemo } from "react";
import { Controller, useForm, type FieldError } from "react-hook-form";
import {
  createPartnerSchema,
  PARTNER_FORM_DEFAULTS,
  type PartnerFormValues,
} from "@/features/partners/schemas/partner.schema";
import { PARTNER_FIELD_LIMITS, PARTNERS_ADMIN } from "@/lib/constants/partners";
import type { Partner } from "@/lib/types/partner";
import { PartnerLogoField } from "./partner-logo-field";

const { FIELDS } = PARTNERS_ADMIN;

const INPUT_CLASSES =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 placeholder:text-neutral-600 transition-colors focus:border-primary/50 focus:outline-none aria-[invalid=true]:border-red-500/60";

interface PartnerFormProps {
  initialData?: Partner;
  isPending: boolean;
  onSubmit: (values: PartnerFormValues) => void;
  onCancel: () => void;
}

const toFormValues = (partner?: Partner): PartnerFormValues =>
  partner
    ? {
        name: partner.name,
        linkUrl: partner.linkUrl,
        displayOrder: partner.displayOrder,
        isActive: partner.isActive,
        logo: undefined,
      }
    : PARTNER_FORM_DEFAULTS;

function FieldErrorText({ id, error }: { id: string; error?: FieldError }) {
  if (!error?.message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-500">
      {error.message}
    </p>
  );
}

export function PartnerForm({ initialData, isPending, onSubmit, onCancel }: PartnerFormProps) {
  const schema = useMemo(() => createPartnerSchema(initialData ? "edit" : "create"), [initialData]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PartnerFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(initialData),
  });
  const isBusy = isPending || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onCancel}
          aria-label={PARTNERS_ADMIN.BACK}
          className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h2 className="text-xl font-semibold">{initialData ? PARTNERS_ADMIN.EDIT : PARTNERS_ADMIN.NEW}</h2>
      </div>

      <div className="space-y-6 rounded-2xl border border-white/10 bg-surface p-6">
        <div>
          <label htmlFor="partner-name" className="mb-3 block text-sm text-neutral-400">{FIELDS.NAME}</label>
          <input id="partner-name" type="text" maxLength={PARTNER_FIELD_LIMITS.NAME_MAX} aria-invalid={Boolean(errors.name)}
            aria-describedby="partner-name-error" className={INPUT_CLASSES} {...register("name")} />
          <FieldErrorText id="partner-name-error" error={errors.name} />
        </div>

        <div>
          <label htmlFor="partner-link" className="mb-3 block text-sm text-neutral-400">{FIELDS.LINK}</label>
          <input id="partner-link" type="url" inputMode="url" maxLength={PARTNER_FIELD_LIMITS.LINK_MAX}
            placeholder="https://" aria-invalid={Boolean(errors.linkUrl)} aria-describedby="partner-link-hint partner-link-error"
            className={INPUT_CLASSES} {...register("linkUrl")} />
          <p id="partner-link-hint" className="mt-2 text-xs text-neutral-500">{FIELDS.LINK_HINT}</p>
          <FieldErrorText id="partner-link-error" error={errors.linkUrl} />
        </div>

        <Controller
          control={control}
          name="logo"
          render={({ field, fieldState }) => (
            <PartnerLogoField id="partner-logo" value={field.value} currentUrl={initialData?.logoUrl}
              error={fieldState.error?.message} disabled={isBusy} onChange={field.onChange} />
          )}
        />

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="partner-order" className="mb-3 block text-sm text-neutral-400">{FIELDS.ORDER}</label>
            <input id="partner-order" type="number" min={0} step={1} aria-invalid={Boolean(errors.displayOrder)}
              aria-describedby="partner-order-error" className={INPUT_CLASSES}
              {...register("displayOrder", { valueAsNumber: true })} />
            <FieldErrorText id="partner-order-error" error={errors.displayOrder} />
          </div>
          <label htmlFor="partner-active" className="flex cursor-pointer items-center gap-3 self-end py-3 text-sm">
            <input id="partner-active" type="checkbox" className="size-5 accent-primary" {...register("isActive")} />
            {FIELDS.ACTIVE}
          </label>
        </div>

        <div className="border-t border-white/10 pt-4">
          <button type="submit" disabled={isBusy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-medium text-black transition-colors hover:bg-primary/90 disabled:opacity-50">
            <Save className="size-4" />
            {isBusy ? PARTNERS_ADMIN.SAVING : PARTNERS_ADMIN.SAVE}
          </button>
        </div>
      </div>
    </form>
  );
}
