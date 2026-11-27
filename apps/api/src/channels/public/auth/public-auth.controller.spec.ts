import { INestApplication, UnauthorizedException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AllExceptionFilter } from "@/common/filters/all-exception.filter";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import { PublicAuthController } from "./public-auth.controller";
import { PublicAuthService } from "./public-auth.service";

describe("PublicAuthController", () => {
  let app: INestApplication;
  const authService = {
    signup: jest.fn(),
    login: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PublicAuthController],
      providers: [
        {
          provide: PublicAuthService,
          useValue: authService,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalPipes(new ZodValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("POST /auth/signup returns auth session payload", async () => {
    authService.signup.mockResolvedValue({
      user: { id: "user-1", email: "test@example.com" },
      session: { access_token: "a", refresh_token: "r" },
    });

    const payload = {
      email: "test@example.com",
      password: "password123",
      name: "Max Mustermann",
      phone: "+491701234567",
    };

    const res = await request(app.getHttpServer())
      .post("/auth/signup")
      .send(payload)
      .expect(201);

    expect(authService.signup).toHaveBeenCalledWith(payload);
    expect(res.body).toEqual(
      expect.objectContaining({
        user: expect.objectContaining({ id: "user-1" }),
        session: expect.objectContaining({ access_token: "a" }),
      })
    );
  });

  it("POST /auth/login returns auth session payload", async () => {
    authService.login.mockResolvedValue({
      user: { id: "user-1", email: "test@example.com" },
      session: { access_token: "a", refresh_token: "r" },
    });

    const payload = {
      email: "test@example.com",
      password: "password123",
    };

    const res = await request(app.getHttpServer())
      .post("/auth/login")
      .send(payload)
      .expect(201);

    expect(authService.login).toHaveBeenCalledWith(payload);
    expect(res.body).toEqual(
      expect.objectContaining({
        user: expect.objectContaining({ id: "user-1" }),
        session: expect.objectContaining({ access_token: "a" }),
      })
    );
  });

  it.each([
    ["/auth/signup", { email: "test@example.com", password: "password123" }],
    ["/auth/signup", { email: "test@example.com", password: "        ", name: "Max", phone: "+49" }],
    ["/auth/login", { email: "invalid", password: "secret" }],
    ["/auth/login", { email: "test@example.com" }],
    ["/auth/login", { email: "test@example.com", password: 123 }],
    ["/auth/login", { email: "test@example.com", password: "secret", role: "admin" }],
    ["/auth/signup", { email: "test@example.com", password: "short", name: "Max", phone: "+49" }],
    ["/auth/signup", { email: "test@example.com", password: "password123", name: " ", phone: "+49" }],
  ])("POST %s rejects invalid input before calling services", async (url, payload) => {
    const res = await request(app.getHttpServer()).post(url).send(payload).expect(400);
    expect(res.body).toEqual({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Request validation failed",
      details: expect.any(Array),
    });
    expect(authService.login).not.toHaveBeenCalled();
    expect(authService.signup).not.toHaveBeenCalled();
  });

  it("POST /auth/signup passes parsed values to the service", async () => {
    authService.signup.mockResolvedValue({});
    await request(app.getHttpServer()).post("/auth/signup").send({
      email: "test@example.com", password: " password123 ", name: " Max ", phone: " +49 ",
    }).expect(201);
    expect(authService.signup).toHaveBeenCalledWith({
      email: "test@example.com", password: " password123 ", name: "Max", phone: "+49",
    });
  });

  it("POST /auth/login returns exception filter payload on unauthorized", async () => {
    authService.login.mockRejectedValue(
      new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      })
    );

    const res = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "test@example.com", password: "wrong" })
      .expect(401);

    expect(res.body).toEqual({
      status: 401,
      code: "INVALID_CREDENTIALS",
      message: "Invalid email or password",
    });
  });
});
