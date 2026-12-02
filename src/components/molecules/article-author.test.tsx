import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArticleAuthor } from "@/components/molecules/article-author";

describe("ArticleAuthor", () => {
  it("shows the author photo next to the name", () => {
    const { container } = render(
      <ArticleAuthor author={{ name: "Ana Ferreira", avatarUrl: "https://api.test/a.webp" }} label="Autor:" />
    );
    expect(screen.getByText("Ana Ferreira")).toBeTruthy();
    expect(container.textContent).toContain("Autor:");
    expect(container.querySelector("img")?.getAttribute("src")).toContain("a.webp");
  });

  it("falls back to initials without a photo", () => {
    const { container } = render(<ArticleAuthor author={{ name: "Ana Ferreira", avatarUrl: null }} />);
    expect(container.textContent).toContain("AF");
  });

  it("renders nothing without an author", () => {
    const { container } = render(<ArticleAuthor author={undefined} />);
    expect(container.firstChild).toBeNull();
  });
});
