import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from "@nestjs/common";
import { PublicAuthService } from "./public-auth.service";

type MockAuthUserService = {
  create: jest.Mock;
  signInWithPassword: jest.Mock;
};

function createSubject() {
  const authUserService: MockAuthUserService = {
    create: jest.fn(),
    signInWithPassword: jest.fn(),
  };

  const service = new PublicAuthService(authUserService as any);

  return { service, authUserService };
}

describe("PublicAuthService", () => {
  it("signup creates a member and returns login session", async () => {
    const { service, authUserService } = createSubject();

    authUserService.create.mockResolvedValue({ id: "user-1" });
    authUserService.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: "user-1", email: "test@example.com" },
        session: { access_token: "a", refresh_token: "r" },
      },
      error: null,
    });

    const result = await service.signup({
      email: "test@example.com",
      password: "password123",
      name: "Max Mustermann",
      phone: "+491701234567",
    });

    expect(authUserService.create).toHaveBeenCalledWith(
      {
        scope: {
          organizationId: "00000000-0000-0000-0000-000000000001",
        },
      },
      expect.objectContaining({
        email: "test@example.com",
        role: "member",
        organization_id: "00000000-0000-0000-0000-000000000001",
        first_name: "Max",
        last_name: "Mustermann",
        phone: "+491701234567",
        display_name: "Max Mustermann",
      })
    );
    expect(authUserService.signInWithPassword).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "password123",
    });
    expect(result).toEqual(
      expect.objectContaining({
        user: expect.objectContaining({ id: "user-1" }),
        session: expect.objectContaining({ access_token: "a" }),
      })
    );
  });

  it("signup rejects missing fields", async () => {
    const { service } = createSubject();

    await expect(
      service.signup({
        email: "",
        password: "password123",
        name: "",
        phone: "",
      })
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("signup rejects short password", async () => {
    const { service } = createSubject();

    await expect(
      service.signup({
        email: "test@example.com",
        password: "123",
        name: "Max",
        phone: "+49",
      })
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("signup maps duplicate email errors to conflict", async () => {
    const { service, authUserService } = createSubject();

    authUserService.create.mockRejectedValue(new Error("User already registered"));

    await expect(
      service.signup({
        email: "dupe@example.com",
        password: "password123",
        name: "Max",
        phone: "+49",
      })
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("login returns session on success", async () => {
    const { service, authUserService } = createSubject();

    authUserService.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: "user-1", email: "test@example.com" },
        session: { access_token: "a", refresh_token: "r" },
      },
      error: null,
    });

    const result = await service.login({ email: "test@example.com", password: "password123" });

    expect(result).toEqual(
      expect.objectContaining({
        user: expect.objectContaining({ id: "user-1" }),
        session: expect.objectContaining({ access_token: "a" }),
      })
    );
  });

  it("login throws unauthorized for invalid credentials", async () => {
    const { service, authUserService } = createSubject();

    authUserService.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "Invalid login credentials" },
    });

    await expect(
      service.login({ email: "test@example.com", password: "wrongpass" })
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
