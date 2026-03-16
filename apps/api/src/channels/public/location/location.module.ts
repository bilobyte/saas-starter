import { Module } from "@nestjs/common";
import { PublicLocationController } from "./location.controller";
import { LocationModule } from "@starter/modules";

@Module({
    imports: [LocationModule],
    controllers: [PublicLocationController],
})
export class PublicLocationModule { }
