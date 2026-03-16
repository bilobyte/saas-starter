import { ModifierOptionDefinitionRow } from "@starter/database";
import { ModifierDefinitionDto, ModifierOptionDefinitionDto } from "@starter/types";
import { toIsoString } from "@/utils/to-iso-string";
import { ModifierDefinitionRowWithRelations } from "@/catalog/repositories";

export function toModifierOptionDefinitionDto(row: ModifierOptionDefinitionRow): ModifierOptionDefinitionDto {
    return {
        id: row.id,
        modifier_definition_id: row.modifier_definition_id,

        name: row.name,
        price_adjustment: row.price_adjustment,
        position: row.position,

        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
        deleted_at: row.deleted_at ? toIsoString(row.deleted_at) : null,
    };
}

export function toModifierDefinitionDto(row: ModifierDefinitionRowWithRelations): ModifierDefinitionDto {
    return {
        id: row.id,
        managed_by: row.managed_by,
        owner_location_id: row.owner_location_id,

        name: row.name,
        min_select: row.min_select,
        max_select: row.max_select,
        is_required: row.is_required,

        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
        deleted_at: row.deleted_at ? toIsoString(row.deleted_at) : null,

        option_definitions: row.option_definitions.map(toModifierOptionDefinitionDto),
    };
}