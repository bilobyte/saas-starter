import { Module } from "@nestjs/common";
import { SetupController } from "./setup.controller";
import { SetupService } from "./setup.service";
import { AdminAccessModule } from "@/channels/admin/access/access.module";
import { SystemStateRepo } from "./system-state.repo";
import { AuthModule, LocationModule } from "@starter/modules";

@Module({
    imports: [
        AdminAccessModule,
        LocationModule,
        AuthModule,
    ],
    providers: [
        SetupService,
        SystemStateRepo
    ],
    exports: [],
    controllers: [
        SetupController
    ],
})
export class AdminSetupModule { }

