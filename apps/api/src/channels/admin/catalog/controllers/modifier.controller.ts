import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import { LocationId, ModifierService } from "@starter/modules";
import type {
    AdminModifierListParams,
    AdminModifierListResponse,
    AdminModifierOptionResponse,
    AdminModifierResponse,
    ModifierCreateInput,
    ModifierUpdateInput,
    CreateModifierOptionDto,
    UpdateModifierOptionDto,
} from "@starter/types";
import { AdminLocationGuard } from "../../auth/guards/admin-location.guard";
import { toAdminModifierDto, toAdminModifierOptionDto } from "../sellable-mappers";

@UseGuards(AdminLocationGuard)
@Controller("admin/catalog/modifiers")
export class ModifierController {
    constructor(private readonly modifierService: ModifierService) { }

    @Get()
    async list(
        @LocationId() locationId: string,
        @Query() params: AdminModifierListParams,
    ): Promise<AdminModifierListResponse> {
        const modifiers = await this.modifierService.list({
            ...params,
            filter: {
                ...params.filter,
                location_id: locationId,
            },
        });

        return { modifiers: modifiers.map(toAdminModifierDto) };
    }

    @Get(":id")
    async getById(
        @LocationId() locationId: string,
        @Param("id") id: string,
    ): Promise<AdminModifierResponse> {
        const modifier = await this.modifierService.getById(id);
        this.assertLocationAccess(modifier.location_id, locationId);

        return { modifier: toAdminModifierDto(modifier) };
    }

    @Post()
    async create(
        @LocationId() locationId: string,
        @Body() body: ModifierCreateInput,
    ): Promise<AdminModifierResponse> {
        const modifier = await this.modifierService.create({
            ...body,
            location_id: locationId,
        });

        return { modifier: toAdminModifierDto(modifier) };
    }

    @Patch(":id")
    async update(
        @LocationId() locationId: string,
        @Param("id") id: string,
        @Body() body: ModifierUpdateInput,
    ): Promise<AdminModifierResponse> {
        const current = await this.modifierService.getById(id);
        this.assertLocationAccess(current.location_id, locationId);

        const modifier = await this.modifierService.update(id, body);
        return { modifier: toAdminModifierDto(modifier) };
    }

    @Delete(":id")
    async delete(
        @LocationId() locationId: string,
        @Param("id") id: string,
    ): Promise<void> {
        const current = await this.modifierService.getById(id);
        this.assertLocationAccess(current.location_id, locationId);
        await this.modifierService.delete(id);
    }

    @Post(":id/options")
    async createOption(
        @LocationId() locationId: string,
        @Param("id") modifierId: string,
        @Body() body: CreateModifierOptionDto,
    ): Promise<AdminModifierOptionResponse> {
        const modifier = await this.modifierService.getById(modifierId);
        this.assertLocationAccess(modifier.location_id, locationId);

        const option = await this.modifierService.createOption({
            ...body,
            modifier_id: modifierId,
        });

        return { option: toAdminModifierOptionDto(option) };
    }

    @Patch(":id/options/:optionId")
    async updateOption(
        @LocationId() locationId: string,
        @Param("id") modifierId: string,
        @Param("optionId") optionId: string,
        @Body() body: UpdateModifierOptionDto,
    ): Promise<AdminModifierOptionResponse> {
        const modifier = await this.modifierService.getById(modifierId);
        this.assertLocationAccess(modifier.location_id, locationId);

        const option = await this.modifierService.updateOption(optionId, body);
        return { option: toAdminModifierOptionDto(option) };
    }

    @Delete(":id/options/:optionId")
    async deleteOption(
        @LocationId() locationId: string,
        @Param("id") modifierId: string,
        @Param("optionId") optionId: string,
    ): Promise<void> {
        const modifier = await this.modifierService.getById(modifierId);
        this.assertLocationAccess(modifier.location_id, locationId);
        await this.modifierService.deleteOption(optionId);
    }

    private assertLocationAccess(entityLocationId: string, requestLocationId: string) {
        if (entityLocationId !== requestLocationId) {
            throw new ForbiddenException("ACCESS_DENIED");
        }
    }
}
