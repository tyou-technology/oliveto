import type { Metadata } from "next";
import { PartnersAdminView } from "@/features/partners";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";

export function generateMetadata(): Metadata {
  return {
    title: PARTNERS_ADMIN.TITLE,
    description: PARTNERS_ADMIN.SUBTITLE,
    robots: { index: false, follow: false },
  };
}

export default function PartnersAdminPage() {
  return <PartnersAdminView />;
}
