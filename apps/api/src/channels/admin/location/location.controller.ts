import { Controller, Get, Post, Body, Param, UseGuards, Patch } from "@nestjs/common";
import { AdminLocationService } from "./location.service";
import { OwnerGuard } from "../auth/guards/owner.guard";
import { ReqUser } from "@/authn/decorators/user.decorator";
import { RequestUser } from "@/authn/types/authn.types";
import { LocationCreateInput, LocationUpdateInput, AdminLocationResponse, AdminLocationsListResponse } from "@starter/types";

@Controller("admin/locations")
export class AdminLocationController {
    constructor(
        private readonly adminLocationService: AdminLocationService
    ) { }

    @Get()
    async list(@ReqUser() user: RequestUser): Promise<AdminLocationsListResponse> {
        const locations = await this.adminLocationService.list(user);
        return { locations };
    }

    @Post()
    @UseGuards(OwnerGuard)
    async create(@Body() input: LocationCreateInput, @ReqUser() user: RequestUser): Promise<AdminLocationResponse> {
        const location = await this.adminLocationService.create(input, user);
        return { location };
    }

    @Get(':id')
    async getById(@Param('id') id: string, @ReqUser() user: RequestUser): Promise<AdminLocationResponse> {
        const location = await this.adminLocationService.getById(id, user);
        return { location };
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() input: LocationUpdateInput, @ReqUser() user: RequestUser): Promise<AdminLocationResponse> {
        const location = await this.adminLocationService.update(id, input, user);
        return { location };
    }
}
