import {
    CategoryDefinitionRow,
    CategoryViewRow,
    LocationRow,
    ModifierOptionDefinitionRow,
    ModifierOptionRow,
    ModifierOptionViewRow,
    PriceRow,
    ProductDefinitionModifierViewRow,
    ProductDefinitionRow,
    ProductDefinitionTagViewRow,
    ProductModifierViewRow,
    ProductTagViewRow,
    ProductVariantDefinitionRow,
    ProductVariantViewRow,
    ProductViewRow
} from "@starter/database";

/** The sellable Product with its relations */
export type ProductViewRowWithRelations = ProductViewRow & {
    category?: CategoryViewRow;
    location?: LocationRow;
    variants?: ProductVariantViewRowWithRelations[];
    modifiers?: ProductModifierViewRowWithRelations[];
    tags?: ProductTagViewRow[];
};

/** The sellable Product Variant with its relations */
export type ProductVariantViewRowWithRelations = ProductVariantViewRow & {
    price: PriceRow
}

export type ProductModifierViewRowWithRelations = ProductModifierViewRow & {
    options: ModifierOptionViewRow[]
}

// Definitions

export type ProductDefinitionRowWithRelations = ProductDefinitionRow & {
    category_definition?: CategoryDefinitionRow;
    location?: LocationRow;
    variant_definitions?: ProductVariantDefinitionRowWithRelations[];
    modifier_definitions?: ProductDefinitionModifierViewRowWithRelations[];
    tags?: ProductDefinitionTagViewRow[];
}

export type ProductVariantDefinitionRowWithRelations = ProductVariantDefinitionRow & {
    price: PriceRow;
}

export type ProductDefinitionModifierViewRowWithRelations = ProductDefinitionModifierViewRow & {
    option_definitions: ModifierOptionDefinitionRow[]
}