"use client";

import Image from "next/image";
import { useEffect, useMemo } from "react";
import { ImageIcon } from "lucide-react";
import { PARTNER_LOGO_RULES, PARTNERS_ADMIN } from "@/lib/constants/partners";

interface PartnerLogoFieldProps {
  id: string;
  value?: File;
  /** Logo already saved on the server (edit mode). */
  currentUrl?: string;
  error?: string;
  disabled?: boolean;
  onChange: (file: File | undefined) => void;
}

export function PartnerLogoField({
  id,
  value,
  currentUrl,
  error,
  disabled,
  onChange,
}: PartnerLogoFieldProps) {
  const objectUrl = useMemo(() => (value ? URL.createObjectURL(value) : undefined), [value]);

  // Release the blob URL when the file changes or the field unmounts.
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const previewUrl = objectUrl ?? currentUrl;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-3 block text-sm text-neutral-400">
        {PARTNERS_ADMIN.FIELDS.LOGO}
      </label>
      <div className="flex items-center gap-4">
        <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-partners-bg">
          {previewUrl ? (
            <Image src={previewUrl} alt="" fill sizes="96px" className="object-contain p-2" />
          ) : (
            <ImageIcon aria-hidden className="size-6 text-neutral-600" />
          )}
        </div>
        <input
          id={id}
          type="file"
          accept={PARTNER_LOGO_RULES.ACCEPT_ATTRIBUTE}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          onChange={(event) => onChange(event.target.files?.[0] ?? undefined)}
          className="block w-full text-sm text-neutral-400 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/20 disabled:opacity-50"
        />
      </div>
      <p id={hintId} className="mt-2 text-xs text-neutral-500">
        {PARTNERS_ADMIN.FIELDS.LOGO_HINT} {currentUrl ? PARTNERS_ADMIN.FIELDS.LOGO_KEEP : ""}
      </p>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
