import Image from "next/image";
import { PARTNERS_SECTION } from "@/lib/constants/partners";
import type { PublicPartner } from "@/lib/types/partner";
import { cn } from "@/lib/utils";

interface PartnerLogoLinkProps {
  partner: PublicPartner;
  className?: string;
}

// Logos are always shown without colour (as in the design) and rest slightly
// faded; hover and keyboard focus bring them to full opacity with a slight lift.
// Pure CSS, so this stays a Server Component; motion-reduce drops the scale and
// the transition.
const LOGO_CLASSES = [
  "object-contain grayscale opacity-60",
  "transition duration-300 ease-out",
  "group-hover:opacity-100 group-hover:scale-[1.04]",
  "group-focus-visible:opacity-100 group-focus-visible:scale-[1.04]",
  "motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100",
].join(" ");

const LOGO_SIZES = "(min-width: 1024px) 180px, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 45vw";

export function PartnerLogoLink({ partner, className }: PartnerLogoLinkProps) {
  return (
    <a
      href={partner.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${partner.name} (${PARTNERS_SECTION.OPENS_IN_NEW_TAB})`}
      className={cn(
        "group flex aspect-square items-center justify-center rounded-md p-5 sm:p-6",
        "outline-none focus-visible:ring-2 focus-visible:ring-black/70",
        className
      )}
    >
      <span className="relative block h-full w-full">
        <Image src={partner.logoUrl} alt={partner.name} fill sizes={LOGO_SIZES} className={LOGO_CLASSES} />
      </span>
    </a>
  );
}
