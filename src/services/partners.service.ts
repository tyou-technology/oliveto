import { apiClient } from "@/lib/api/client";
import { CACHE_TAGS, PUBLIC_DATA_REVALIDATE_SECONDS } from "@/lib/config/cache-tags";
import { env } from "@/lib/env";
import type { ApiResponse } from "@/lib/types/api.types";
import type { Partner, PartnerWritePayload, PublicPartner } from "@/lib/types/partner";

const PARTNERS_PATH = "/partners";
const ACTIVE_PATH = `${PARTNERS_PATH}/active`;
const EMPTY_PARTNERS: PublicPartner[] = [];

// The shared apiClient defaults to JSON; with that header axios 1.x would
// serialize FormData to JSON and drop the file. Declaring multipart keeps the
// FormData intact and the browser then sets the boundary itself.
const MULTIPART_CONFIG = { headers: { "Content-Type": "multipart/form-data" } };

/** Builds the multipart body; only defined fields are sent so PATCH stays partial. */
export function toPartnerFormData(payload: PartnerWritePayload): FormData {
  const form = new FormData();
  if (payload.name !== undefined) form.append("name", payload.name);
  if (payload.linkUrl !== undefined) form.append("linkUrl", payload.linkUrl);
  if (payload.displayOrder !== undefined) form.append("displayOrder", String(payload.displayOrder));
  if (payload.isActive !== undefined) form.append("isActive", String(payload.isActive));
  if (payload.logo) form.append("logo", payload.logo);
  return form;
}

export const partnersService = {
  /**
   * Server-side fetch for the home page (ISR, tagged for on-demand revalidation).
   * Never throws: when the API is unreachable (e.g. during `next build` in Docker)
   * it returns an empty list and the section is simply not rendered.
   */
  getPublicActive: async (): Promise<PublicPartner[]> => {
    const base = env.API_INTERNAL_URL ?? env.NEXT_PUBLIC_API_URL;
    try {
      const response = await fetch(`${base}${ACTIVE_PATH}`, {
        next: { revalidate: PUBLIC_DATA_REVALIDATE_SECONDS, tags: [CACHE_TAGS.PARTNERS] },
      });
      if (!response.ok) return EMPTY_PARTNERS;
      const json: ApiResponse<PublicPartner[]> = await response.json();
      return Array.isArray(json.data) ? json.data : EMPTY_PARTNERS;
    } catch {
      return EMPTY_PARTNERS;
    }
  },

  list: async (): Promise<Partner[]> => {
    const response = await apiClient.get<ApiResponse<Partner[]>>(PARTNERS_PATH);
    return response.data.data;
  },

  getById: async (id: string): Promise<Partner> => {
    const response = await apiClient.get<ApiResponse<Partner>>(`${PARTNERS_PATH}/${id}`);
    return response.data.data;
  },

  create: async (payload: PartnerWritePayload): Promise<Partner> => {
    const response = await apiClient.post<ApiResponse<Partner>>(
      PARTNERS_PATH,
      toPartnerFormData(payload),
      MULTIPART_CONFIG
    );
    return response.data.data;
  },

  update: async (id: string, payload: PartnerWritePayload): Promise<Partner> => {
    const response = await apiClient.patch<ApiResponse<Partner>>(
      `${PARTNERS_PATH}/${id}`,
      toPartnerFormData(payload),
      MULTIPART_CONFIG
    );
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`${PARTNERS_PATH}/${id}`);
  },
};
