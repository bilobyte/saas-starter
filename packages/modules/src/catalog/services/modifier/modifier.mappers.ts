import { toIsoString } from "@/utils/to-iso-string";
import type { ModifierOptionViewRow } from "@starter/database";
import type { ModifierDto, ModifierOptionDto } from "@starter/types";
import type { ModifierViewRowWithRelations } from "../../repositories/modifier";

export function toModifierOptionDto(row: ModifierOptionViewRow): ModifierOptionDto {
    return {
        id: row.modifier_option_id,
        modifier_id: row.modifier_id,

        is_active: row.modifier_option_is_active,
        position: row.position,

        name: row.name,
        price_adjustment: row.price_adjustment,

        created_at: toIsoString(row.modifier_option_created_at),
        updated_at: toIsoString(row.modifier_option_updated_at),
        deleted_at: row.modifier_option_deleted_at
            ? toIsoString(row.modifier_option_deleted_at)
            : null,
    };
}

export function toModifierDto(row: ModifierViewRowWithRelations): ModifierDto {
    return {
        id: row.modifier_id,
        modifier_definition_id: row.modifier_definition_id,
        managed_by: row.modifier_definition_managed_by,
        location_id: row.modifier_location_id,

        name: row.modifier_definition_name,
        is_required: row.modifier_definition_is_required,
        min_select: row.modifier_definition_min_select,
        max_select: row.modifier_definition_max_select,
        is_active: row.modifier_is_active,

        created_at: toIsoString(row.modifier_created_at),
        updated_at: toIsoString(row.modifier_updated_at),
        deleted_at: row.modifier_deleted_at ? toIsoString(row.modifier_deleted_at) : null,

        product_count: row.product_count,
        options: row.options.map(toModifierOptionDto),
    };
}
