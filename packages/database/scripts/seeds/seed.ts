import "reflect-metadata";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { isExecutedDirectly, runSeedAsMain } from "./_utils";
import {
    AuthModule,
    AuthUserService,
    CoreModule,
    OrganizationModule,
    OrganizationService,
    UserProfileModule,
    UserProfileService,
} from "../../../modules/src";
import type { ServiceContext } from "../../../modules/src";

const SEEDED_ORGANIZATION_ID = "00000000-0000-0000-0000-000000000001";
const SEEDED_ORGANIZATION_NAME = "Seed Organization";
const SEEDED_ADMIN_EMAIL = "admin@example.com";
const SEEDED_ADMIN_PASSWORD = "password123";

@Module({
    imports: [CoreModule, OrganizationModule, AuthModule, UserProfileModule],
})
class SeedModule { }

export async function seedStarter() {
    const app = await NestFactory.createApplicationContext(SeedModule);

    try {
        const organizationService = app.get(OrganizationService);
        const authUserService = app.get(AuthUserService);
        const userProfileService = app.get(UserProfileService);

        const organization = await organizationService.upsert({
            id: SEEDED_ORGANIZATION_ID,
            name: SEEDED_ORGANIZATION_NAME,
        });

        const ctx: ServiceContext = {
            scope: {
                organizationId: organization.id,
            },
        };

        const userInput = {
            email: SEEDED_ADMIN_EMAIL,
            password: SEEDED_ADMIN_PASSWORD,
            role: "admin",
            organization_id: organization.id,
            first_name: "Admin",
            last_name: null,
            phone: null,
            avatar_url: null,
            display_name: "Seeded Admin",
        } as const;

        const existingUser = await authUserService.findByEmail(SEEDED_ADMIN_EMAIL);

        if (!existingUser) {
            await authUserService.create(ctx, userInput);
            return;
        }

        await userProfileService.upsert(ctx, {
            user_id: existingUser.id,
            email: userInput.email,
            first_name: userInput.first_name,
            last_name: userInput.last_name,
            phone: userInput.phone,
            avatar_url: userInput.avatar_url,
            display_name: userInput.display_name,
        });
    } finally {
        await app.close();
    }
}

async function main() {
    await runSeedAsMain("seed", seedStarter);
}

if (isExecutedDirectly(import.meta.url)) {
    void main();
}
