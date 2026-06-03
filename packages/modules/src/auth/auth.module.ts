import { Module } from "@nestjs/common";
import { AuthUserService } from "./auth-user.service";
import { UserProfileModule } from "../user-profile";

@Module({
    imports: [
        UserProfileModule
    ],
    providers: [
        AuthUserService
    ],
    exports: [
        AuthUserService
    ]
})
export class AuthModule { }
