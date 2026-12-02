import { PartnerLogoLink } from "@/components/molecules/partner-logo-link";
import { PARTNERS_SECTION } from "@/lib/constants/partners";
import type { PublicPartner } from "@/lib/types/partner";

interface PartnersSectionProps {
  partners: PublicPartner[];
}

const TITLE_ID = "partners-title";

/**
 * "Parceiros e Clientes." band of the home (layout from the home PDF): light grey
 * background, square cells, at most 6 per row on large screens and fewer on
 * smaller ones. Renders nothing when there are no active partners.
 */
export function PartnersSection({ partners }: PartnersSectionProps) {
  if (partners.length === 0) return null;

  return (
    <section aria-labelledby={TITLE_ID} className="bg-partners-bg px-8 pt-10 pb-16 md:px-16">
      <div className="mx-auto max-w-6xl">
        <h2 id={TITLE_ID} className="mb-4 text-sm text-black">
          {PARTNERS_SECTION.TITLE}
        </h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {partners.map((partner) => (
            <li key={partner.id}>
              <PartnerLogoLink partner={partner} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
