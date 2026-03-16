import type {
    CreateModifierDefinitionDto,
    CreateModifierOptionDefinitionDto,
    UpdateModifierDefinitionDto,
    UpdateModifierOptionDefinitionDto,
} from "@/dtos/catalog/modifier/modifier-definition";

export interface ModifierDefinitionCreateInput extends CreateModifierDefinitionDto { }
export interface ModifierDefinitionUpdateInput extends UpdateModifierDefinitionDto { }

export interface ModifierOptionDefinitionCreateInput extends CreateModifierOptionDefinitionDto { }
export interface ModifierOptionDefinitionUpdateInput extends UpdateModifierOptionDefinitionDto { }
