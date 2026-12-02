import { z } from "zod";
import {
  PARTNER_FIELD_LIMITS,
  PARTNER_LOGO_RULES,
  PARTNERS_ADMIN,
} from "@/lib/constants/partners";

const { ERRORS } = PARTNERS_ADMIN;
const LINK_PROTOCOLS = ["http:", "https:"];
const ACCEPTED_TYPES: readonly string[] = PARTNER_LOGO_RULES.ACCEPTED_TYPES;

export type PartnerFormMode = "create" | "edit";

/** Absolute http(s) URL only — blocks `javascript:`, `data:` and relative paths. */
export function isHttpUrl(value: string): boolean {
  try {
    return LINK_PROTOCOLS.includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const logoFileSchema = z
  .custom<File>((value) => typeof File !== "undefined" && value instanceof File)
  .refine((file) => ACCEPTED_TYPES.includes(file.type), ERRORS.LOGO_TYPE)
  .refine((file) => file.size <= PARTNER_LOGO_RULES.MAX_BYTES, ERRORS.LOGO_SIZE);

/**
 * Client-side mirror of the API rules. The API re-validates everything (and
 * checks the real image format), so this is for fast feedback only.
 */
export function createPartnerSchema(mode: PartnerFormMode) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(PARTNER_FIELD_LIMITS.NAME_MIN, ERRORS.NAME_MIN)
        .max(PARTNER_FIELD_LIMITS.NAME_MAX, ERRORS.NAME_MAX),
      linkUrl: z
        .string()
        .trim()
        .max(PARTNER_FIELD_LIMITS.LINK_MAX, ERRORS.LINK_MAX)
        .refine(isHttpUrl, ERRORS.LINK_INVALID),
      displayOrder: z
        .number({ invalid_type_error: ERRORS.ORDER_INVALID })
        .int(ERRORS.ORDER_INVALID)
        .min(0, ERRORS.ORDER_INVALID),
      isActive: z.boolean(),
      logo: logoFileSchema.optional(),
    })
    .superRefine((values, ctx) => {
      if (mode === "create" && !values.logo) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["logo"], message: ERRORS.LOGO_REQUIRED });
      }
    });
}

export type PartnerFormValues = z.infer<ReturnType<typeof createPartnerSchema>>;

export const PARTNER_FORM_DEFAULTS: PartnerFormValues = {
  name: "",
  linkUrl: "",
  displayOrder: 0,
  isActive: true,
  logo: undefined,
};
