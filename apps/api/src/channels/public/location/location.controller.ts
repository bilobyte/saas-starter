import { Controller, Get, Param, NotFoundException } from "@nestjs/common";
import { PublicLocationsListResponse, PublicLocationResponse } from "@starter/types";
import { toPublicLocation } from "./mappers";
import { Public } from "@/authn/decorators/public.decorator";
import { LocationService } from "@starter/modules";

@Public()
@Controller("public/locations")
export class PublicLocationController {
    constructor(private readonly locationService: LocationService) { }

    @Get()
    async listLocations(): Promise<PublicLocationsListResponse> {
        const locations = await this.locationService.list();
        return { locations: locations.map(toPublicLocation) };
    }

    @Get(":id")
    async getLocation(@Param("id") id: string): Promise<PublicLocationResponse> {
        const location = await this.locationService.getById(id);
        if (!location) {
            throw new NotFoundException(`Location with id ${id} not found`);
        }
        return { location: toPublicLocation(location) };
    }
}