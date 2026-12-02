import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UsersAdminView } from "@/features/users/components/users-admin-view";
import { useUsers } from "@/features/users/hooks/useUsers";
import { USERS_ADMIN } from "@/lib/constants/users";
import { Role, type User } from "@/lib/types/api.types";

vi.mock("@/features/users/hooks/useUsers", () => ({ useUsers: vi.fn() }));
vi.mock("@/features/auth/hooks/useLogout", () => ({ useLogout: () => ({ mutate: vi.fn() }) }));

const makeUser = (id: string, name: string, role: Role): User => ({
  id,
  name,
  email: `${id}@example.com`,
  role,
  avatarUrl: null,
  createdAt: "2026-04-22T19:18:15.695Z",
  updatedAt: "2026-04-22T19:18:15.695Z",
});

const users = [
  makeUser("super", "Super Pessoa", Role.SUPER_ADMIN),
  makeUser("admin", "Admin Pessoa", Role.ADMIN),
  makeUser("other-admin", "Outro Admin", Role.ADMIN),
  makeUser("editor", "Editor Pessoa", Role.EDITOR),
];

const mutation = () => ({ mutate: vi.fn(), isPending: false });

const mockUsers = (overrides: Record<string, unknown> = {}) => {
  const value = {
    users,
    isLoading: false,
    isError: false,
    createUser: mutation(),
    updateUser: mutation(),
    changePassword: mutation(),
    ...overrides,
  };
  vi.mocked(useUsers).mockReturnValue(value as unknown as ReturnType<typeof useUsers>);
  return value;
};

const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const { ACTIONS } = USERS_ADMIN;

describe("UsersAdminView", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists users with their role labels", () => {
    mockUsers();
    render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);

    expect(screen.getByText("Admin Pessoa")).toBeTruthy();
    expect(screen.getByText("Super admin")).toBeTruthy();
    expect(screen.getAllByText("Administrador")).toHaveLength(2);
  });

  it("shows the loading state", () => {
    mockUsers({ users: [], isLoading: true });
    render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);

    expect(screen.getByRole("status").textContent).toContain(USERS_ADMIN.LOADING);
  });

  it("shows the error state", () => {
    mockUsers({ users: [], isError: true });
    render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);

    expect(screen.getByRole("alert").textContent).toContain(USERS_ADMIN.LOAD_ERROR);
  });

  it("an ADMIN cannot edit a SUPER_ADMIN nor change another ADMIN's password", () => {
    mockUsers();
    render(<UsersAdminView actor={{ id: "admin", role: Role.ADMIN }} />);

    const blocked = screen.getAllByRole("button", { name: ACTIONS.NO_PERMISSION }) as HTMLButtonElement[];
    // Super: edit + password; Outro Admin: password only.
    expect(blocked).toHaveLength(3);
    expect(blocked.every((b) => b.disabled)).toBe(true);
    expect(button(`${ACTIONS.EDIT} Outro Admin`).disabled).toBe(false);
    expect(button(`${ACTIONS.CHANGE_PASSWORD} de Admin Pessoa`).disabled).toBe(false);
    expect(button(`${ACTIONS.CHANGE_PASSWORD} de Editor Pessoa`).disabled).toBe(false);
  });

  it("a SUPER_ADMIN can act on everyone", () => {
    mockUsers();
    render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);

    expect(screen.queryAllByRole("button", { name: ACTIONS.NO_PERMISSION })).toHaveLength(0);
  });

  it("changes a password after a matching confirmation", async () => {
    const { changePassword } = mockUsers();
    render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);

    fireEvent.click(button(`${ACTIONS.CHANGE_PASSWORD} de Editor Pessoa`));
    fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.PASSWORD_NEW), { target: { value: "nova-senha-1" } });
    fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.PASSWORD_CONFIRM), { target: { value: "nova-senha-2" } });
    fireEvent.click(button(USERS_ADMIN.PASSWORD_DIALOG.CONFIRM));

    expect(await screen.findByText(USERS_ADMIN.ERRORS.PASSWORD_MISMATCH)).toBeTruthy();
    expect(changePassword.mutate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.PASSWORD_CONFIRM), { target: { value: "nova-senha-1" } });
    fireEvent.click(button(USERS_ADMIN.PASSWORD_DIALOG.CONFIRM));

    await waitFor(() =>
      expect(changePassword.mutate).toHaveBeenCalledWith(
        { id: "editor", password: "nova-senha-1" },
        expect.any(Object)
      )
    );
  });

  describe("password generator", () => {
    const { GENERATOR, FIELDS } = USERS_ADMIN;
    const writeText = vi.fn().mockResolvedValue(undefined);

    beforeEach(() => {
      Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    });

    const generatedText = () => document.querySelector("code")?.textContent ?? "";

    it("fills both fields on create, shows the password and copies it", async () => {
      const { createUser } = mockUsers();
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(USERS_ADMIN.NEW));

      fireEvent.click(button(GENERATOR.GENERATE_ARIA));

      const password = (screen.getByLabelText(FIELDS.PASSWORD) as HTMLInputElement).value;
      expect(password.length).toBeGreaterThanOrEqual(16);
      expect((screen.getByLabelText(FIELDS.PASSWORD_CONFIRM) as HTMLInputElement).value).toBe(password);
      expect(await screen.findByText(GENERATOR.GENERATED)).toBeTruthy();
      expect(generatedText()).toBe(password);

      fireEvent.click(button(GENERATOR.COPY_ARIA));
      await waitFor(() => expect(writeText).toHaveBeenCalledWith(password));

      fireEvent.change(screen.getByLabelText(FIELDS.NAME), { target: { value: "Nova Pessoa" } });
      fireEvent.change(screen.getByLabelText(FIELDS.EMAIL), { target: { value: "nova@example.com" } });
      fireEvent.click(button(USERS_ADMIN.SAVE));

      await waitFor(() =>
        expect(createUser.mutate).toHaveBeenCalledWith(expect.objectContaining({ password }), expect.any(Object))
      );
    });

    it("stops showing the password once it is edited by hand", async () => {
      mockUsers();
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(USERS_ADMIN.NEW));
      fireEvent.click(button(GENERATOR.GENERATE_ARIA));
      expect(await screen.findByText(GENERATOR.GENERATED)).toBeTruthy();

      fireEvent.change(screen.getByLabelText(FIELDS.PASSWORD), { target: { value: "outra-senha-1" } });

      await waitFor(() => expect(screen.queryByText(GENERATOR.GENERATED)).toBeNull());
    });

    it("works in the change-password dialog", async () => {
      const { changePassword } = mockUsers();
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(`${ACTIONS.CHANGE_PASSWORD} de Editor Pessoa`));

      fireEvent.click(button(GENERATOR.GENERATE_ARIA));
      const password = (screen.getByLabelText(FIELDS.PASSWORD_NEW) as HTMLInputElement).value;
      expect(await screen.findByText(GENERATOR.GENERATED)).toBeTruthy();
      fireEvent.click(button(USERS_ADMIN.PASSWORD_DIALOG.CONFIRM));

      await waitFor(() =>
        expect(changePassword.mutate).toHaveBeenCalledWith({ id: "editor", password }, expect.any(Object))
      );
    });
  });

  describe("photo", () => {
    const photo = new File(["png-bytes"], "foto.png", { type: "image/png" });

    beforeEach(() => {
      URL.createObjectURL = vi.fn(() => "blob:preview");
      URL.revokeObjectURL = vi.fn();
    });

    it("uploads the chosen photo when creating a user", async () => {
      const { createUser } = mockUsers();
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(USERS_ADMIN.NEW));

      fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.AVATAR), { target: { files: [photo] } });
      fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.NAME), { target: { value: "Nova Pessoa" } });
      fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.EMAIL), { target: { value: "nova@example.com" } });
      fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.PASSWORD), { target: { value: "segura123" } });
      fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.PASSWORD_CONFIRM), { target: { value: "segura123" } });
      fireEvent.click(button(USERS_ADMIN.SAVE));

      await waitFor(() =>
        expect(createUser.mutate).toHaveBeenCalledWith(
          expect.objectContaining({ name: "Nova Pessoa", avatar: photo }),
          expect.any(Object)
        )
      );
    });

    it("rejects a non-image file before sending", async () => {
      const { createUser } = mockUsers();
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(USERS_ADMIN.NEW));

      const pdf = new File(["%PDF"], "doc.pdf", { type: "application/pdf" });
      fireEvent.change(screen.getByLabelText(USERS_ADMIN.FIELDS.AVATAR), { target: { files: [pdf] } });
      fireEvent.click(button(USERS_ADMIN.SAVE));

      expect(await screen.findByText(USERS_ADMIN.ERRORS.AVATAR_TYPE)).toBeTruthy();
      expect(createUser.mutate).not.toHaveBeenCalled();
    });

    it("removes the current photo when editing", async () => {
      const withPhoto = users.map((u) =>
        u.id === "editor" ? { ...u, avatarUrl: "https://api.test/api/uploads/avatars/a.webp" } : u
      );
      const { updateUser } = mockUsers({ users: withPhoto });
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(`${ACTIONS.EDIT} Editor Pessoa`));

      fireEvent.click(button(USERS_ADMIN.FIELDS.AVATAR_REMOVE_ARIA));
      expect(screen.getByText(USERS_ADMIN.FIELDS.AVATAR_WILL_REMOVE, { exact: false })).toBeTruthy();
      fireEvent.click(button(USERS_ADMIN.SAVE));

      await waitFor(() =>
        expect(updateUser.mutate).toHaveBeenCalledWith(
          { id: "editor", profile: { removeAvatar: true }, role: undefined },
          expect.any(Object)
        )
      );
    });

    it("offers no remove button when the user has no photo", () => {
      mockUsers();
      render(<UsersAdminView actor={{ id: "super", role: Role.SUPER_ADMIN }} />);
      fireEvent.click(button(`${ACTIONS.EDIT} Editor Pessoa`));

      expect(screen.queryByRole("button", { name: USERS_ADMIN.FIELDS.AVATAR_REMOVE_ARIA })).toBeNull();
    });
  });

  it("locks the role select when editing yourself", () => {
    mockUsers();
    render(<UsersAdminView actor={{ id: "admin", role: Role.ADMIN }} />);

    fireEvent.click(button(`${ACTIONS.EDIT} Admin Pessoa`));

    expect((screen.getByLabelText(USERS_ADMIN.FIELDS.ROLE) as HTMLSelectElement).disabled).toBe(true);
    expect(screen.queryByRole("option", { name: "Super admin" })).toBeNull();
  });
});
