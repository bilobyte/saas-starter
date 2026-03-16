import { Module } from "@nestjs/common";
import { AdminAuthController } from "./auth.controller";
import { AdminAuthService } from "./auth.service";
import { AdminLocationGuard } from "./guards/admin-location.guard";
import { AuthModule } from "@starter/modules";

@Module({
    imports: [
        AuthModule, // provides authUserService for AdminAuthService
    ],
    providers: [
        AdminAuthService,
        AdminLocationGuard,
    ],
    exports: [
        AdminLocationGuard,
    ],
    controllers: [AdminAuthController],
})
export class AdminAuthModule { }