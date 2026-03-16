import { Module } from "@nestjs/common";
import { LocationService } from "./location.service";
import { LocationRepo } from "./location.repo";

@Module({
    providers: [
        LocationRepo,
        LocationService
    ],
    exports: [
        LocationService,
    ],
})
export class LocationModule { }