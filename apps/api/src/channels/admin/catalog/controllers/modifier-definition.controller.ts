import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
} from "@nestjs/common";
import { ModifierDefinitionService } from "@starter/modules";
import {
    AdminModifierDefinitionGetParams,
    AdminModifierDefinitionListParams,
    AdminModifierDefinitionListResponse,
    AdminModifierDefinitionResponse,
    AdminModifierOptionDefinitionResponse,
    ModifierDefinitionCreateInput,
    ModifierDefinitionUpdateInput,
    ModifierOptionDefinitionCreateInput,
    ModifierOptionDefinitionUpdateInput,
} from "@starter/types";
import {
    toAdminModifierDefinitionDto,
    toAdminModifierOptionDefinitionDto,
} from "../definition-mappers";

@Controller("admin/catalog/modifier-definitions")
export class ModifierDefinitionController {
    constructor(
        private readonly modifierDefinitionService: ModifierDefinitionService,
    ) { }

    @Get()
    async list(
        @Query() params: AdminModifierDefinitionListParams,
    ): Promise<AdminModifierDefinitionListResponse> {
        const limit = Number(params.pagination?.limit ?? 20);
        const offset = Number(params.pagination?.offset ?? 0);

        const [modifier_definitions, total] = await Promise.all([
            this.modifierDefinitionService.list(params),
            this.modifierDefinitionService.count(params),
        ]);

        return {
            modifier_definitions: modifier_definitions.map(toAdminModifierDefinitionDto),
            total,
            limit,
            offset,
        };
    }

    @Get(":id")
    async getById(
        @Param("id") id: string,
        @Query() _params: AdminModifierDefinitionGetParams,
    ): Promise<AdminModifierDefinitionResponse> {
        const modifier_definition = await this.modifierDefinitionService.getById(id);
        return { modifier_definition: toAdminModifierDefinitionDto(modifier_definition) };
    }

    @Post()
    async create(
        @Body() body: ModifierDefinitionCreateInput,
    ): Promise<AdminModifierDefinitionResponse> {
        const modifier_definition = await this.modifierDefinitionService.create(body);
        return { modifier_definition: toAdminModifierDefinitionDto(modifier_definition) };
    }

    @Patch(":id")
    async update(
        @Param("id") id: string,
        @Body() body: ModifierDefinitionUpdateInput,
    ): Promise<AdminModifierDefinitionResponse> {
        const modifier_definition = await this.modifierDefinitionService.update(id, body);
        return { modifier_definition: toAdminModifierDefinitionDto(modifier_definition) };
    }

    @Delete(":id")
    async delete(@Param("id") id: string): Promise<void> {
        await this.modifierDefinitionService.delete(id);
    }

    @Post(":id/option-definitions")
    async createOptionDefinition(
        @Param("id") modifierDefinitionId: string,
        @Body() body: ModifierOptionDefinitionCreateInput,
    ): Promise<AdminModifierOptionDefinitionResponse> {
        const modifier_definition = await this.modifierDefinitionService.createOptionDefinition({
            ...body,
            modifier_definition_id: modifierDefinitionId,
        });

        const option_definition = modifier_definition.option_definitions.at(-1);
        if (!option_definition) {
            throw new Error("Failed to resolve created modifier option definition");
        }

        return {
            option_definition: toAdminModifierOptionDefinitionDto(option_definition),
        };
    }

    @Patch(":id/option-definitions/:optionDefinitionId")
    async updateOptionDefinition(
        @Param("id") modifierDefinitionId: string,
        @Param("optionDefinitionId") optionDefinitionId: string,
        @Body() body: ModifierOptionDefinitionUpdateInput,
    ): Promise<AdminModifierOptionDefinitionResponse> {
        const modifier_definition = await this.modifierDefinitionService.updateOptionDefinition(
            modifierDefinitionId,
            optionDefinitionId,
            body,
        );

        const option_definition = modifier_definition.option_definitions.find(
            (item) => item.id === optionDefinitionId,
        );
        if (!option_definition) {
            throw new Error(`Modifier option definition ${optionDefinitionId} not found`);
        }

        return {
            option_definition: toAdminModifierOptionDefinitionDto(option_definition),
        };
    }

    @Delete(":id/option-definitions/:optionDefinitionId")
    async deleteOptionDefinition(
        @Param("id") modifierDefinitionId: string,
        @Param("optionDefinitionId") optionDefinitionId: string,
    ): Promise<AdminModifierDefinitionResponse> {
        const modifier_definition = await this.modifierDefinitionService.deleteOptionDefinition(
            modifierDefinitionId,
            optionDefinitionId,
        );

        return { modifier_definition: toAdminModifierDefinitionDto(modifier_definition) };
    }
}
