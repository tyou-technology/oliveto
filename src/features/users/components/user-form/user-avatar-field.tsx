"use client";

import { Trash2 } from "lucide-react";
import { useRef } from "react";
import { UserAvatar } from "@/components/atoms/user-avatar";
import { useObjectUrl } from "@/hooks/use-object-url";
import { USER_AVATAR_RULES, USERS_ADMIN } from "@/lib/constants/users";

const { FIELDS } = USERS_ADMIN;

interface UserAvatarFieldProps {
  id: string;
  /** Name used for the initials while there is no photo. */
  name: string;
  /** Photo chosen in this form, not uploaded yet. */
  value?: File;
  /** Photo already saved on the server (edit mode). */
  currentUrl: string | null;
  /** The saved photo is marked for removal. */
  removed: boolean;
  error?: string;
  disabled?: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

/** Round preview + file picker + remove button for the user photo. */
export function UserAvatarField({
  id,
  name,
  value,
  currentUrl,
  removed,
  error,
  disabled,
  onSelect,
  onRemove,
}: UserAvatarFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrl = useObjectUrl(value);

  const previewUrl = objectUrl ?? (removed ? null : currentUrl);
  const canRemove = Boolean(value) || (Boolean(currentUrl) && !removed);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const remove = (): void => {
    // Clears the native input so choosing the same file again still fires onChange.
    if (inputRef.current) inputRef.current.value = "";
    onRemove();
  };

  return (
    <div>
      <label htmlFor={id} className="mb-3 block text-sm text-neutral-400">
        {FIELDS.AVATAR}
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar name={name} avatarUrl={previewUrl} size="lg" />
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={USER_AVATAR_RULES.ACCEPT_ATTRIBUTE}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onSelect(file);
          }}
          className="block min-w-0 flex-1 text-sm text-neutral-400 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/20 disabled:opacity-50"
        />
        {canRemove && (
          <button
            type="button"
            onClick={remove}
            disabled={disabled}
            aria-label={FIELDS.AVATAR_REMOVE_ARIA}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-50"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {FIELDS.AVATAR_REMOVE}
          </button>
        )}
      </div>
      <p id={hintId} className="mt-2 text-xs text-neutral-500">
        {FIELDS.AVATAR_HINT} {removed && currentUrl && !value ? FIELDS.AVATAR_WILL_REMOVE : ""}
      </p>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
