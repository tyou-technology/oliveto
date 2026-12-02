import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";
import { Role } from "@/lib/types/api.types";
import { toUserFormData, usersService } from "@/services/users.service";

vi.mock("@/lib/api/client", () => ({
  apiClient: { post: vi.fn(), patch: vi.fn(), get: vi.fn() },
}));

const response = { data: { data: { id: "u1" } } };
const photo = new File(["png"], "foto.png", { type: "image/png" });
const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

describe("usersService", () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockResolvedValue(response);
    vi.mocked(apiClient.patch).mockResolvedValue(response);
  });

  it("creates as JSON when there is no photo", async () => {
    const payload = { name: "Ana", email: "ana@example.com", password: "segura123", role: Role.EDITOR };
    await usersService.create(payload);
    expect(apiClient.post).toHaveBeenCalledWith("/users", payload, undefined);
  });

  it("creates as multipart when a photo is attached", async () => {
    await usersService.create({
      name: "Ana",
      email: "ana@example.com",
      password: "segura123",
      role: Role.EDITOR,
      avatar: photo,
    });
    const [, body, config] = vi.mocked(apiClient.post).mock.calls.at(-1)!;
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get("avatar")).toBe(photo);
    expect((body as FormData).get("role")).toBe(Role.EDITOR);
    expect(config).toEqual(MULTIPART);
  });

  it("sends a photo removal as JSON", async () => {
    await usersService.update("u1", { removeAvatar: true });
    expect(apiClient.patch).toHaveBeenCalledWith("/users/u1", { removeAvatar: true }, undefined);
  });

  it("only puts defined fields in the multipart body", () => {
    const form = toUserFormData({ name: "Ana", email: undefined, avatar: photo });
    expect([...form.keys()]).toEqual(["name", "avatar"]);
  });
});
