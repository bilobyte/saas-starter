import { CategoryDto } from "@starter/types";
import { toIsoString } from "@/utils/to-iso-string";
import { CategoryViewRowWithRelations } from "@/catalog/repositories";
import { toProductDto } from "../product/product.mappers";

export function toCategoryDto(row: CategoryViewRowWithRelations): CategoryDto {
    return {
        id: row.category_id,
        definition_id: row.category_definition_id,
        managed_by: row.category_definition_managed_by,
        location_id: row.category_location_id,
        visibility: row.category_visibility,
        position: row.category_position,
        created_at: toIsoString(row.category_created_at),
        updated_at: toIsoString(row.category_updated_at),
        deleted_at: row.category_deleted_at ? toIsoString(row.category_deleted_at) : null,
        name: row.name,
        kind: row.kind,
        product_count: row.product_count,
        products: row.products?.map(toProductDto),
    };
}