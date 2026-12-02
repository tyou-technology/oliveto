import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { usePartners } from "@/features/partners/hooks/usePartners";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";
import { partnersService } from "@/services/partners.service";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

const partner = {
  id: "p1",
  name: "Sucatão",
  logoUrl: "https://api.example.com/api/uploads/partners/a.webp",
  linkUrl: "https://wa.me/5543999999999",
  displayOrder: 0,
  isActive: true,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
};

const createWrapper = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

describe("usePartners", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    toast.success.mockClear();
    toast.error.mockClear();
  });

  it("loads the admin list", async () => {
    vi.spyOn(partnersService, "list").mockResolvedValue([partner]);
    const { result } = renderHook(() => usePartners(), { wrapper: createWrapper() });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.partners).toEqual([partner]);
  });

  it("creates a partner, refetches the list and shows a success toast", async () => {
    const list = vi.spyOn(partnersService, "list").mockResolvedValue([]);
    vi.spyOn(partnersService, "create").mockResolvedValue(partner);
    const { result } = renderHook(() => usePartners(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current.createPartner.mutateAsync({ name: "Sucatão", linkUrl: partner.linkUrl });

    expect(toast.success).toHaveBeenCalledWith(PARTNERS_ADMIN.TOASTS.CREATED);
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
  });

  it("shows a friendly error toast when a mutation fails", async () => {
    vi.spyOn(partnersService, "list").mockResolvedValue([partner]);
    vi.spyOn(partnersService, "delete").mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => usePartners(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await expect(result.current.deletePartner.mutateAsync("p1")).rejects.toThrow();
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
