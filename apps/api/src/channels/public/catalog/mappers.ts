import type {
    CategoryDto,
    ModifierDto,
    ProductDto,
    PublicCategory,
    PublicModifier,
    PublicProduct,
} from "@starter/types";

export function toPublicCategory(dto: CategoryDto): PublicCategory {
    return dto;
}

export function toPublicProduct(dto: ProductDto): PublicProduct {
    return dto;
}

export function toPublicModifier(dto: ModifierDto): PublicModifier {
    return dto;
}
