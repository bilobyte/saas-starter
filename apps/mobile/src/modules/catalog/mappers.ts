import { PublicCategory, PublicProduct } from "@starter/types";
import { Category, ModifierGroup, Product, ProductVariant } from "./types";

function toVariant(raw: NonNullable<PublicProduct["variants"]>[number]): ProductVariant {
    return {
        ...raw,
        name: raw.title,
        price_amount: raw.price?.amount ?? 0,
        is_available: raw.is_active ?? true,
    };
}

function toModifierGroup(raw: NonNullable<PublicProduct["modifier_groups"]>[number]): ModifierGroup {
    return {
        ...raw,
        required: raw.is_required,
    };
}

function getProductBasePrice(variants?: ProductVariant[]): number {
    if (!variants || variants.length === 0) return 0;
    const defaultVariant = variants.find((variant) => variant.is_default);
    return defaultVariant?.price_amount ?? variants[0].price_amount;
}

export function toProduct(raw: PublicProduct): Product {
    const variants = raw.variants?.map(toVariant);
    const modifierGroups = raw.modifier_groups?.map(toModifierGroup);

    return {
        ...raw,
        name: raw.title,
        price_amount: getProductBasePrice(variants),
        variants,
        modifier_groups: modifierGroups,
    };
}

export function toCategory(raw: PublicCategory): Category {
    return {
        ...raw,
        items: raw.products?.map(toProduct),
    };
}
