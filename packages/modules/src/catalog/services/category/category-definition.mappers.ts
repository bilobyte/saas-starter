import { CategoryDefinitionRowWithRelations } from "@/catalog/repositories";
import { toIsoString } from "@/utils/to-iso-string";
import { toProductDefinitionDto } from "../product/product-definition.mappers";
import { CategoryDefinitionDto } from "@starter/types";

export function toCategoryDefinitionDto(row: CategoryDefinitionRowWithRelations): CategoryDefinitionDto {
    return {
        id: row.id,
        managed_by: row.managed_by,
        owner_location_id: row.owner_location_id,
        name: row.name,
        kind: row.kind,
        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
        deleted_at: row.deleted_at ? toIsoString(row.deleted_at) : null,
        product_definitions: row.product_definitions?.map(toProductDefinitionDto),
    };
}