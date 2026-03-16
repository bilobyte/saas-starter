import type { CategoryDefinitionDto } from "@/dtos/catalog/category/category-definition";
import type { AdminLocation } from "@/http/location";
import type { AdminProductDefinition } from "../../product-definition";

export interface AdminCategoryDefinition extends Omit<CategoryDefinitionDto, "product_definitions"> {
    owner_location?: Omit<AdminLocation, "can_manage">;
    product_definitions?: AdminProductDefinition[];
}
