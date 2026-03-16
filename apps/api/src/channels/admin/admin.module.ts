import { Module } from "@nestjs/common";
import { AdminSetupModule } from "./setup/setup.module";
import { AdminAuthModule } from "./auth/auth.module";
import { AdminOrgModule } from "./org/org.module";
import { AdminUserProfileModule } from "./user-profile/user-profile.module";
import { AdminLocationModule } from "./location/location.module";
import { AdminAccessModule } from "./access/access.module";

@Module({
    imports: [
        AdminAuthModule,
        AdminSetupModule,
        AdminOrgModule,
        AdminUserProfileModule,
        AdminAccessModule,
        AdminLocationModule,
    ],
    exports: [],
    providers: [],
})
export class AdminModule { }
