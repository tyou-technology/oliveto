import { cva } from "class-variance-authority";
import Image from "next/image";
import { cn } from "@/lib/utils";

const AVATAR_PIXELS = { xs: 24, sm: 32, md: 40, lg: 64 } as const;

export type UserAvatarSize = keyof typeof AVATAR_PIXELS;

const userAvatarVariants = cva(
  "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/20 font-semibold text-primary",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-8 text-xs",
        md: "size-10 text-sm",
        lg: "size-16 text-lg",
      },
    },
    defaultVariants: { size: "md" },
  }
);

interface UserAvatarProps {
  name: string;
  avatarUrl: string | null | undefined;
  size?: UserAvatarSize;
  className?: string;
}

/** First letter of the first and last names, e.g. "Ana Ferreira" → "AF". */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

/**
 * Round photo when the user has one, initials otherwise. Decorative: callers
 * always show the name next to it.
 */
export function UserAvatar({ name, avatarUrl, size = "md", className }: UserAvatarProps) {
  const pixels = AVATAR_PIXELS[size];
  return (
    <span aria-hidden="true" className={cn(userAvatarVariants({ size }), className)}>
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt=""
          width={pixels}
          height={pixels}
          className="size-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
