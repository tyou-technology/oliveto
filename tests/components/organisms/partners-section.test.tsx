import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PartnersSection } from "@/components/organisms/partners-section";
import type { PublicPartner } from "@/lib/types/partner";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    <img src={src} alt={alt} className={className} />
  ),
}));

const partner = (id: number): PublicPartner => ({
  id: `p${id}`,
  name: `Parceiro ${id}`,
  logoUrl: `https://api.example.com/api/uploads/partners/${id}.webp`,
  linkUrl: `https://parceiro${id}.com.br`,
});

describe("PartnersSection", () => {
  it("renders nothing when there are no active partners", () => {
    const { container } = render(<PartnersSection partners={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders every partner (no 12-item cap) as a labelled list", () => {
    const partners = Array.from({ length: 14 }, (_, i) => partner(i + 1));
    render(<PartnersSection partners={partners} />);

    const section = screen.getByRole("region", { name: "Parceiros e Clientes." });
    expect(within(section).getAllByRole("listitem")).toHaveLength(14);
  });

  it("uses at most 6 columns, fewer on smaller screens", () => {
    render(<PartnersSection partners={[partner(1)]} />);
    const grid = screen.getByRole("list");

    expect(grid).toHaveClass("grid-cols-2", "sm:grid-cols-3", "md:grid-cols-4", "lg:grid-cols-6");
    expect(grid.className).not.toMatch(/grid-cols-(7|8|9|1\d)/);
  });

  it("links each logo to the partner URL in a new tab, safely", () => {
    render(<PartnersSection partners={[partner(1)]} />);
    const link = screen.getByRole("link", { name: "Parceiro 1 (abre em nova aba)" });

    expect(link).toHaveAttribute("href", "https://parceiro1.com.br");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows faded grayscale logos that reach full opacity (still grayscale) on hover and keyboard focus", () => {
    render(<PartnersSection partners={[partner(1)]} />);
    const logo = screen.getByRole("img", { name: "Parceiro 1" });

    expect(logo).toHaveClass(
      "grayscale",
      "opacity-60",
      "group-hover:opacity-100",
      "group-focus-visible:opacity-100",
      "motion-reduce:transition-none"
    );
    expect(logo.className).not.toMatch(/grayscale-0/);
    expect(logo).toHaveAttribute("src", partner(1).logoUrl);
  });
});
