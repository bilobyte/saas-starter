import { Module } from "@nestjs/common";
import { AdminAuthController } from "./auth.controller";
import { AdminAuthService } from "./auth.service";
import { AuthModule } from "@starter/modules";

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
