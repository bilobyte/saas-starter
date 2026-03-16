import { Module } from "@nestjs/common";
import { AdminSetupModule } from "./setup/setup.module";
import { AdminAuthModule } from "./auth/auth.module";
import { AdminOrgModule } from "./org/org.module";
import { AdminUserProfileModule } from "./user-profile/user-profile.module";
import { AdminCatalogModule } from "./catalog/catalog.module";
import { AdminLocationModule } from "./location/location.module";
import { AdminOrderModule } from "./order/order.module";
import { AdminCustomerModule } from "./customer/customer.module";
import { AdminAnalyticsModule } from "./analytics/analytics.module";

@Module({
    imports: [
        AdminAuthModule,
        AdminSetupModule,
        AdminOrgModule,
        AdminUserProfileModule,
        AdminCatalogModule,
        AdminLocationModule,
        AdminOrderModule,
        AdminCustomerModule,
        AdminAnalyticsModule,
    ],
    exports: [],
    providers: [],
})
export class AdminModule { }
