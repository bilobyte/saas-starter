import { Module } from "@nestjs/common";
import { AuthModule } from "@repo/modules";
import { PublicAuthController } from "./public-auth.controller";
import { PublicAuthService } from "./public-auth.service";

@Module({
    imports: [AuthModule],
    controllers: [PublicAuthController],
    providers: [PublicAuthService],
})
export class PublicAuthModule { }
