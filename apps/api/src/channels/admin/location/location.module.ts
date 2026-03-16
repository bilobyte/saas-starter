import { Module } from "@nestjs/common";
import { AdminLocationService } from "../location/location.service";
import { AdminLocationController } from "../location/location.controller";
import { AdminAccessModule } from "../access/access.module";
import { LocationModule } from "@starter/modules";

@Module({
    imports: [
        AdminAccessModule, // Provides AdminLocationMembershipService
        LocationModule,
    ],
    controllers: [
        AdminLocationController,
    ],
    providers: [
        AdminLocationService,
    ],
    exports: [
        AdminLocationService,
    ],
})
export class AdminLocationModule { }