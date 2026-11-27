import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { UserProfileService } from "@repo/modules";
import { AllExceptionFilter } from "@/common/filters/all-exception.filter";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import { AdminUserProfileController } from "./user-profile.controller";

describe("AdminUserProfileController validation", () => {
    let app: INestApplication;
    const service = { update: jest.fn() };
    const profile = {
        user_id: "u1", email: "member@example.com", first_name: null, last_name: null,
        display_name: null, phone: null, avatar_url: null,
        created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    };

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            controllers: [AdminUserProfileController],
            providers: [{ provide: UserProfileService, useValue: service }],
        }).compile();
        app = moduleRef.createNestApplication();
        app.useGlobalFilters(new AllExceptionFilter());
        app.useGlobalPipes(new ZodValidationPipe());
        app.use((req, _res, next) => {
            req.context = { auth: { principal: { type: "user-session", id: "u1", roles: [], organizationId: "o1" } } };
            next();
        });
        await app.init();
    });
    afterAll(async () => { await app.close(); });
    beforeEach(() => {
        jest.clearAllMocks();
        service.update.mockResolvedValue(profile);
    });

    it.each(["/admin/profiles/me", "/admin/profiles/u1"])("PATCH %s preserves null values", async url => {
        await request(app.getHttpServer()).patch(url).send({ first_name: null }).expect(200);
        expect(service.update).toHaveBeenCalledWith(expect.anything(), "u1", { first_name: null });
    });

    it.each(["/admin/profiles/me", "/admin/profiles/u1"])("PATCH %s rejects unknown fields before mutation", async url => {
        const res = await request(app.getHttpServer()).patch(url).send({ email: "attacker@example.com" }).expect(400);
        expect(res.body.code).toBe("VALIDATION_ERROR");
        expect(service.update).not.toHaveBeenCalled();
    });
});
