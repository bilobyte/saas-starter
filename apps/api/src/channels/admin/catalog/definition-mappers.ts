import type {
    AdminCategoryDefinition,
    AdminModifierDefinition,
    AdminModifierOptionDefinition,
    AdminProductDefinition,
    AdminProductVariantDefinition,
    CategoryDefinitionDto,
    ModifierDefinitionDto,
    ModifierOptionDefinitionDto,
    ProductDefinitionDto,
    ProductVariantDefinitionDto,
} from "@starter/types";

export function toAdminProductDefinitionDto(dto: ProductDefinitionDto): AdminProductDefinition {
    return dto;
}

export function toAdminProductVariantDefinitionDto(dto: ProductVariantDefinitionDto): AdminProductVariantDefinition {
    return dto;
}

export function toAdminCategoryDefinitionDto(dto: CategoryDefinitionDto): AdminCategoryDefinition {
    return dto;
}

export function toAdminModifierDefinitionDto(dto: ModifierDefinitionDto): AdminModifierDefinition {
    return dto;
}

export function toAdminModifierOptionDefinitionDto(dto: ModifierOptionDefinitionDto): AdminModifierOptionDefinition {
    return dto;
}
