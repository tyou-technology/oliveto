import type { Metadata } from "next";
import { UsersAdminPage } from "@/features/users";
import { USERS_ADMIN } from "@/lib/constants/users";

export function generateMetadata(): Metadata {
  return {
    title: USERS_ADMIN.TITLE,
    description: USERS_ADMIN.SUBTITLE,
    robots: { index: false, follow: false },
  };
}

export default function UsersAdminRoutePage() {
  return <UsersAdminPage />;
}
