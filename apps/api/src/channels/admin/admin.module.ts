import { Module } from "@nestjs/common";
import { AdminAuthModule } from "./auth/admin-auth.module";
import { AdminUserProfileModule } from "./user-profile/user-profile.module";

@Module({
    imports: [
        AdminAuthModule,
        AdminUserProfileModule,
    ],
    exports: [],
    providers: [],
})
export class AdminModule { }
