import { Module } from "@nestjs/common";
import { PublicLocationModule } from "./location/location.module";
import { PublicAuthModule } from "./auth/public-auth.module";

@Module({
    imports: [
        PublicLocationModule,
        PublicAuthModule,
    ],
})
export class PublicModule { }
