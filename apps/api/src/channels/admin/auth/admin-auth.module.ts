import { Module } from "@nestjs/common";
import { AdminAuthController } from "./admin-auth.controller";
import { AdminAuthService } from "./admin-auth.service";
import { AuthModule } from "@repo/modules";

@Module({
    imports: [
        AuthModule, // provides authUserService for AdminAuthService
    ],
    providers: [
        AdminAuthService,
    ],
    controllers: [AdminAuthController],
})
export class AdminAuthModule { }
