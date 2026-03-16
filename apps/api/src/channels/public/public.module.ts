import { Module } from "@nestjs/common";
import { PublicCatalogModule } from "./catalog/catalog.module";
import { PublicLocationModule } from "./location/location.module";
import { PublicCheckoutModule } from "./checkout/checkout.module";
import { PublicOrderModule } from "./order/order.module";
import { PublicAuthModule } from "./auth/public-auth.module";

@Module({
    imports: [
        PublicLocationModule,
        PublicCatalogModule,
        PublicCheckoutModule,
        PublicOrderModule,
        PublicAuthModule,
    ],
})
export class PublicModule { }
