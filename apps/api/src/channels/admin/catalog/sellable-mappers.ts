import type {
    AdminCategory,
    AdminModifier,
    AdminModifierOption,
    AdminProduct,
    AdminProductVariant,
    CategoryDto,
    ModifierDto,
    ModifierOptionDto,
    ProductDto,
    ProductVariantDto,
} from "@starter/types";

export function toAdminProductDto(dto: ProductDto): AdminProduct {
    return dto;
}

export function toAdminProductVariantDto(dto: ProductVariantDto): AdminProductVariant {
    return dto;
}

export function toAdminCategoryDto(dto: CategoryDto): AdminCategory {
    return dto;
}

export function toAdminModifierDto(dto: ModifierDto): AdminModifier {
    return dto;
}

export function toAdminModifierOptionDto(dto: ModifierOptionDto): AdminModifierOption {
    return dto;
}
