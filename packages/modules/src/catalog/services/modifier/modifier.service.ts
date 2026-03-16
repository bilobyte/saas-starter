import { Injectable, NotFoundException } from "@nestjs/common";
import type {
    CreateModifierDto,
    CreateModifierOptionDto,
    ModifierDto,
    ModifierListParams,
    ModifierOptionDto,
    UpdateModifierDto,
    UpdateModifierOptionDto,
} from "@starter/types";
import { ModifierRepository } from "../../repositories/modifier";
import { ModifierDefinitionRepository } from "../../repositories/modifier/modifier-definition.repo";
import { toModifierDto, toModifierOptionDto } from "./modifier.mappers";
import { TxClient } from "@/database";

@Injectable()
export class ModifierService {
    constructor(
        private readonly repo: ModifierRepository,
        private readonly modifierDefinitionRepo: ModifierDefinitionRepository,
    ) { }

    async list(params: ModifierListParams): Promise<ModifierDto[]> {
        const rows = await this.repo.list(params);
        return rows.map(toModifierDto);
    }

    async count(params: ModifierListParams): Promise<number> {
        return this.repo.count(params);
    }

    async getById(id: string): Promise<ModifierDto> {
        const row = await this.repo.getById(id);
        if (!row) {
            throw new NotFoundException(`Modifier ${id} not found`);
        }
        return toModifierDto(row);
    }

    async create(input: CreateModifierDto): Promise<ModifierDto> {
        return this.runInTx(undefined, async (tx) => {
            const modifierRepo = this.repo.forTransaction(tx);
            const modifierDefinitionRepo = this.modifierDefinitionRepo.forTransaction(tx);

            const modifierDefinition = await modifierDefinitionRepo.create({
                managed_by: "location",
                owner_location_id: input.location_id,
                name: input.name,
                min_select: input.min_select ?? 0,
                max_select: input.max_select ?? null,
                is_required: input.is_required ?? false,
            });

            const modifier = await modifierRepo.create({
                modifier_definition_id: modifierDefinition.id,
                location_id: input.location_id,
                is_active: input.is_active ?? true,
            });

            const row = await modifierRepo.getById(modifier.id);
            if (!row) {
                throw new NotFoundException(`Modifier ${modifier.id} not found`);
            }

            return toModifierDto(row);
        });
    }

    async update(id: string, input: UpdateModifierDto): Promise<ModifierDto> {
        return this.runInTx(undefined, async (tx) => {
            const modifierRepo = this.repo.forTransaction(tx);
            const modifierDefinitionRepo = this.modifierDefinitionRepo.forTransaction(tx);

            const current = await modifierRepo.getById(id);
            if (!current) {
                throw new NotFoundException(`Modifier ${id} not found`);
            }

            await modifierDefinitionRepo.update(current.modifier_definition_id, {
                name: input.name,
                min_select: input.min_select,
                max_select: input.max_select,
                is_required: input.is_required,
            });

            await modifierRepo.update(id, {
                is_active: input.is_active,
            });

            const row = await modifierRepo.getById(id);
            if (!row) {
                throw new NotFoundException(`Modifier ${id} not found`);
            }

            return toModifierDto(row);
        });
    }

    async delete(id: string): Promise<void> {
        const current = await this.repo.getById(id);
        if (!current) {
            throw new NotFoundException(`Modifier ${id} not found`);
        }
        await this.repo.delete(id);
    }

    async createOption(input: CreateModifierOptionDto): Promise<ModifierOptionDto> {
        return this.runInTx(undefined, async (tx) => {
            const modifierRepo = this.repo.forTransaction(tx);
            const modifierDefinitionRepo = this.modifierDefinitionRepo.forTransaction(tx);

            const modifier = await modifierRepo.getById(input.modifier_id);
            if (!modifier) {
                throw new NotFoundException(`Modifier ${input.modifier_id} not found`);
            }

            const [optionDefinition] = await modifierDefinitionRepo.createOptionDefinitions([{
                modifier_definition_id: modifier.modifier_definition_id,
                name: input.name,
                price_adjustment: input.price_adjustment ?? 0,
                position: input.position ?? "0",
            }]);

            if (!optionDefinition) {
                throw new NotFoundException("Failed to create modifier option definition");
            }

            const [option] = await modifierRepo.createOptions([{
                modifier_id: input.modifier_id,
                modifier_option_definition_id: optionDefinition.id,
                is_active: input.is_active ?? true,
                position: input.position ?? "0",
                price_adjustment_override: input.price_adjustment ?? 0,
            }]);

            if (!option) {
                throw new NotFoundException("Failed to create modifier option");
            }

            const refreshedModifier = await modifierRepo.getById(input.modifier_id);
            const mapped = refreshedModifier?.options?.find((item) => item.modifier_option_id === option.id);
            if (!mapped) {
                throw new NotFoundException(`Modifier option ${option.id} not found`);
            }

            return toModifierOptionDto(mapped);
        });
    }

    async updateOption(id: string, input: UpdateModifierOptionDto): Promise<ModifierOptionDto> {
        return this.runInTx(undefined, async (tx) => {
            const modifierRepo = this.repo.forTransaction(tx);
            const modifierDefinitionRepo = this.modifierDefinitionRepo.forTransaction(tx);

            const current = await this.findOption(id, modifierRepo);
            if (!current) {
                throw new NotFoundException(`Modifier option ${id} not found`);
            }

            await modifierDefinitionRepo.updateOptionDefinition(current.modifier_option_definition_id, {
                name: input.name,
                price_adjustment: input.price_adjustment,
                position: input.position,
            });

            const option = await modifierRepo.updateOption(id, {
                is_active: input.is_active,
                position: input.position,
                price_adjustment_override: input.price_adjustment,
            });

            if (!option) {
                throw new NotFoundException(`Modifier option ${id} not found`);
            }

            const modifier = await modifierRepo.getById(option.modifier_id);
            const mapped = modifier?.options?.find((item) => item.modifier_option_id === id);
            if (!mapped) {
                throw new NotFoundException(`Modifier option ${id} not found`);
            }

            return toModifierOptionDto(mapped);
        });
    }

    async deleteOption(id: string): Promise<void> {
        await this.repo.deleteOption(id);
    }

    private async findOption(id: string, repo: ModifierRepository) {
        const modifiers = await repo.list({});
        for (const modifier of modifiers) {
            const option = modifier.options.find((item) => item.modifier_option_id === id);
            if (option) {
                return option;
            }
        }

        return null;
    }

    private runInTx<T>(tx: TxClient | undefined, fn: (t: TxClient) => Promise<T>): Promise<T> {
        if (tx) return fn(tx);
        return this.repo.withTransaction(fn);
    }
}
