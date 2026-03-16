import type {
    ModifierDefinitionDto,
    ModifierOptionDefinitionDto,
} from "@/dtos/catalog/modifier/modifier-definition";

export interface AdminModifierDefinition extends Omit<ModifierDefinitionDto, "option_definitions"> {
    option_definitions?: AdminModifierOptionDefinition[];
}

export interface AdminModifierOptionDefinition extends ModifierOptionDefinitionDto { }
