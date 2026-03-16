import {
    CategoryDefinitionRow,
    CategoryViewRow,
    LocationRow,
    ProductDefinitionRow,
    ProductViewRow,
} from "@starter/database";

export type CategoryViewRowWithRelations = CategoryViewRow & {
    products?: ProductViewRow[]
}

export type CategoryDefinitionRowWithRelations = CategoryDefinitionRow & {
    location?: LocationRow;
    product_definitions?: ProductDefinitionRow[]
}
