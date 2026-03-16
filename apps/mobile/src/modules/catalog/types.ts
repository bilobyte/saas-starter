import {
    PublicCategory,
    PublicModifierGroup,
    PublicModifierOption,
    PublicProduct,
    PublicProductTag,
    PublicProductVariant,
} from "@starter/types";

export interface ProductVariant extends Omit<PublicProductVariant, "title" | "price" | "is_active"> {
    name: string;
    price_amount: number;
    is_available: boolean;
}

export type ModifierOption = PublicModifierOption;

export interface ModifierGroup extends Omit<PublicModifierGroup, "is_required"> {
    required: boolean;
    options?: ModifierOption[];
}

export interface Product extends Omit<PublicProduct, "title" | "variants" | "modifier_groups"> {
    name: string;
    price_amount: number;
    variants?: ProductVariant[];
    modifier_groups?: ModifierGroup[];
    tags?: PublicProductTag[];
}

export interface Category extends Omit<PublicCategory, "products"> {
    items?: Product[];
}

/** @deprecated Use Product */
export type MenuItem = Product;
