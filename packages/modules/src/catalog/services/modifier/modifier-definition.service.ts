import { Injectable, NotFoundException } from "@nestjs/common";
import type {
    CreateModifierDefinitionDto,
    CreateModifierOptionDefinitionDto,
    ModifierDefinitionDto,
    UpdateModifierDefinitionDto,
    UpdateModifierOptionDefinitionDto,
} from "@starter/types";
import {
    ModifierDefinitionListParams,
    ModifierDefinitionRepository,
} from "../../repositories/modifier";
import { toModifierDefinitionDto } from "./modifier-definition.mappers";

@Injectable()
export class ModifierDefinitionService {
    constructor(private readonly repo: ModifierDefinitionRepository) { }

    async list(params: ModifierDefinitionListParams = {}): Promise<ModifierDefinitionDto[]> {
        const rows = await this.repo.list(params);
        return rows.map(toModifierDefinitionDto);
    }

    async count(params: ModifierDefinitionListParams = {}): Promise<number> {
        return this.repo.count(params);
    }

    async getById(id: string): Promise<ModifierDefinitionDto> {
        const row = await this.repo.getById(id);
        if (!row) {
            throw new NotFoundException(`Modifier definition ${id} not found`);
        }
        return toModifierDefinitionDto(row);
    }

    async create(input: CreateModifierDefinitionDto): Promise<ModifierDefinitionDto> {
        const modifierDefinition = await this.repo.create({
            managed_by: input.managed_by,
            owner_location_id: input.owner_location_id ?? null,
            name: input.name,
            min_select: input.min_select ?? 0,
            max_select: input.max_select ?? null,
            is_required: input.is_required ?? false,
        });

        const row = await this.repo.getById(modifierDefinition.id);
        if (!row) {
            throw new NotFoundException(
                `Modifier definition ${modifierDefinition.id} not found`,
            );
        }

        return toModifierDefinitionDto(row);
    }

    async update(id: string, input: UpdateModifierDefinitionDto): Promise<ModifierDefinitionDto> {
        const current = await this.repo.getById(id);
        if (!current) {
            throw new NotFoundException(`Modifier definition ${id} not found`);
        }

        await this.repo.update(id, {
            name: input.name,
            min_select: input.min_select,
            max_select: input.max_select,
            is_required: input.is_required,
        });

        const row = await this.repo.getById(id);
        if (!row) {
            throw new NotFoundException(`Modifier definition ${id} not found`);
        }

        return toModifierDefinitionDto(row);
    }

    async delete(id: string): Promise<void> {
        const current = await this.repo.getById(id);
        if (!current) {
            throw new NotFoundException(`Modifier definition ${id} not found`);
        }
        await this.repo.delete(id);
    }

    async createOptionDefinition(
        input: CreateModifierOptionDefinitionDto,
    ): Promise<ModifierDefinitionDto> {
        if (!input.modifier_definition_id) {
            throw new Error("modifier_definition_id is required");
        }

        await this.repo.createOptionDefinitions([{
            modifier_definition_id: input.modifier_definition_id,
            name: input.name,
            price_adjustment: input.price_adjustment ?? 0,
            position: input.position ?? "0",
        }]);

        const row = await this.repo.getById(input.modifier_definition_id);
        if (!row) {
            throw new NotFoundException(
                `Modifier definition ${input.modifier_definition_id} not found`,
            );
        }

        return toModifierDefinitionDto(row);
    }

    async updateOptionDefinition(
        modifierDefinitionId: string,
        optionDefinitionId: string,
        input: UpdateModifierOptionDefinitionDto,
    ): Promise<ModifierDefinitionDto> {
        await this.repo.updateOptionDefinition(optionDefinitionId, {
            name: input.name,
            price_adjustment: input.price_adjustment,
            position: input.position,
        });

        const row = await this.repo.getById(modifierDefinitionId);
        if (!row) {
            throw new NotFoundException(
                `Modifier definition ${modifierDefinitionId} not found`,
            );
        }

        return toModifierDefinitionDto(row);
    }

    async deleteOptionDefinition(
        modifierDefinitionId: string,
        optionDefinitionId: string,
    ): Promise<ModifierDefinitionDto> {
        await this.repo.deleteOptionDefinition(optionDefinitionId);

        const row = await this.repo.getById(modifierDefinitionId);
        if (!row) {
            throw new NotFoundException(
                `Modifier definition ${modifierDefinitionId} not found`,
            );
        }

        return toModifierDefinitionDto(row);
    }
}
