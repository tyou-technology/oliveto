import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PartnerForm } from "@/features/partners/components/partner-form/partner-form";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";
import type { Partner } from "@/lib/types/partner";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

beforeAll(() => {
  // jsdom has no object URLs; the logo preview needs them.
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

const existing: Partner = {
  id: "p1",
  name: "Sucatão",
  logoUrl: "https://api.example.com/api/uploads/partners/a.webp",
  linkUrl: "https://wa.me/5543999999999",
  displayOrder: 3,
  isActive: false,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
};

const png = new File([new Uint8Array(10)], "logo.png", { type: "image/png" });

const renderForm = (props: Partial<Parameters<typeof PartnerForm>[0]> = {}) => {
  const onSubmit = vi.fn();
  render(<PartnerForm isPending={false} onSubmit={onSubmit} onCancel={vi.fn()} {...props} />);
  return { onSubmit };
};

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("PartnerForm", () => {
  it("associates every input with a visible label", () => {
    renderForm();
    for (const label of Object.values({
      name: PARTNERS_ADMIN.FIELDS.NAME,
      link: PARTNERS_ADMIN.FIELDS.LINK,
      logo: PARTNERS_ADMIN.FIELDS.LOGO,
      order: PARTNERS_ADMIN.FIELDS.ORDER,
      active: PARTNERS_ADMIN.FIELDS.ACTIVE,
    })) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });

  it("shows validation errors and does not submit an empty create form", async () => {
    const { onSubmit } = renderForm();
    fireEvent.click(screen.getByRole("button", { name: PARTNERS_ADMIN.SAVE }));

    expect(await screen.findByText(PARTNERS_ADMIN.ERRORS.NAME_MIN)).toBeInTheDocument();
    expect(screen.getByText(PARTNERS_ADMIN.ERRORS.LINK_INVALID)).toBeInTheDocument();
    expect(screen.getByText(PARTNERS_ADMIN.ERRORS.LOGO_REQUIRED)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits name, link, order, active flag and the selected logo", async () => {
    const { onSubmit } = renderForm();
    type(PARTNERS_ADMIN.FIELDS.NAME, "Roger Auto Center");
    type(PARTNERS_ADMIN.FIELDS.LINK, "https://instagram.com/roger");
    type(PARTNERS_ADMIN.FIELDS.ORDER, "2");
    fireEvent.change(screen.getByLabelText(PARTNERS_ADMIN.FIELDS.LOGO), { target: { files: [png] } });
    fireEvent.click(screen.getByRole("button", { name: PARTNERS_ADMIN.SAVE }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toEqual({
      name: "Roger Auto Center",
      linkUrl: "https://instagram.com/roger",
      displayOrder: 2,
      isActive: true,
      logo: png,
    });
  });

  it("prefills the edit form and allows saving without a new logo", async () => {
    const { onSubmit } = renderForm({ initialData: existing });

    expect(screen.getByLabelText(PARTNERS_ADMIN.FIELDS.NAME)).toHaveValue("Sucatão");
    expect(screen.getByLabelText(PARTNERS_ADMIN.FIELDS.ACTIVE)).not.toBeChecked();
    expect(screen.getByText(PARTNERS_ADMIN.EDIT)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: PARTNERS_ADMIN.SAVE }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ displayOrder: 3, isActive: false, logo: undefined });
  });

  it("disables the submit button while saving", () => {
    renderForm({ isPending: true });
    expect(screen.getByRole("button", { name: PARTNERS_ADMIN.SAVING })).toBeDisabled();
  });
});
