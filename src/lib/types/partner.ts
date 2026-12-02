/** Shape returned by the public `GET /partners/active` endpoint. */
export interface PublicPartner {
  id: string;
  name: string;
  logoUrl: string;
  linkUrl: string;
}

/** Full partner returned by the admin endpoints. */
export interface Partner extends PublicPartner {
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Payload sent as multipart/form-data to `POST /partners` and `PATCH /partners/:id`. */
export interface PartnerWritePayload {
  name?: string;
  linkUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
  logo?: File;
}
