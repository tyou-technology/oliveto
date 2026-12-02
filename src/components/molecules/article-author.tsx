import { UserAvatar, type UserAvatarSize } from "@/components/atoms/user-avatar";
import { cn } from "@/lib/utils";

interface ArticleAuthorProps {
  author?: { name: string; avatarUrl: string | null } | null;
  /** Text before the name, e.g. "Autor:". */
  label?: string;
  size?: UserAvatarSize;
  className?: string;
  nameClassName?: string;
}

/** Author photo (or initials) next to the author name; renders nothing without an author. */
export function ArticleAuthor({
  author,
  label,
  size = "xs",
  className,
  nameClassName,
}: ArticleAuthorProps) {
  if (!author?.name) return null;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <UserAvatar name={author.name} avatarUrl={author.avatarUrl} size={size} />
      <p>
        {label && <>{label} </>}
        <span className={nameClassName}>{author.name}</span>
      </p>
    </div>
  );
}
