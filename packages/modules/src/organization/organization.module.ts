import { Module } from "@nestjs/common";
import { OrganizationService } from "./services";

@Module({
    providers: [OrganizationService],
    exports: [OrganizationService],
})
export class OrganizationModule { }
