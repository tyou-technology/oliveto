import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getInitials, UserAvatar } from "@/components/atoms/user-avatar";

describe("UserAvatar", () => {
  it.each([
    ["Ana Ferreira", "AF"],
    ["  maria  da silva souza ", "MS"],
    ["Pedro", "P"],
    ["", ""],
  ])("initials of %j are %j", (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });

  it("shows the initials when there is no photo", () => {
    const { container } = render(<UserAvatar name="Ana Ferreira" avatarUrl={null} />);
    expect(container.textContent).toBe("AF");
    expect(container.querySelector("img")).toBeNull();
  });

  it("shows the photo with a fixed size when there is one", () => {
    const { container } = render(
      <UserAvatar name="Ana Ferreira" avatarUrl="https://api.test/a.webp" size="sm" />
    );
    const img = container.querySelector("img")!;
    expect(img.getAttribute("width")).toBe("32");
    expect(img.getAttribute("height")).toBe("32");
    expect(container.textContent).toBe("");
  });

  it("is hidden from assistive tech (the name is always shown next to it)", () => {
    const { container } = render(<UserAvatar name="Ana" avatarUrl={null} />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  });
});
