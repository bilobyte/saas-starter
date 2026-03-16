import {
    ProductDefinitionModifierViewRowWithRelations,
    ProductDefinitionRowWithRelations,
    ProductVariantDefinitionRowWithRelations
} from "@/catalog/repositories";
import {
    ModifierOptionDefinitionRow,
    ProductDefinitionTagViewRow
} from "@starter/database";
import {
    ModifierOptionDefinitionDto,
    ProductDefinitionDto,
    ProductDefinitionModifierDto,
    ProductDefinitionTagDto,
    ProductVariantDefinitionDto
} from "@starter/types";
import { toPriceDto } from "../price/mappers";
import { toCategoryDefinitionDto } from "../category/category-definition.mappers";
import { toIsoString } from "@/utils/to-iso-string";

function toProductDefinitionTagDto(row: ProductDefinitionTagViewRow): ProductDefinitionTagDto {
    return {
        product_definition_id: row.link_product_definition_id,
        position: row.link_position,
        name: row.tag_name,
        id: row.tag_id,
        is_system: row.tag_is_system,
        key: row.tag_key,
        created_at: toIsoString(row.link_created_at),
        updated_at: toIsoString(row.link_updated_at)
    };
}

function toProductModifierDefinitionDto(row: ProductDefinitionModifierViewRowWithRelations): ProductDefinitionModifierDto {
    return {
        id: row.link_modifier_definition_id,
        product_definition_id: row.link_product_definition_id,
        position: row.link_position,

        name: row.modifier_definition_name,
        min_select: row.modifier_definition_min_select,
        max_select: row.modifier_definition_max_select,
        is_required: row.modifier_definition_is_required,

        managed_by: row.modifier_definition_managed_by,
        owner_location_id: row.modifier_definition_owner_location_id,

        created_at: toIsoString(row.link_created_at),
        updated_at: toIsoString(row.link_updated_at),
        deleted_at: row.link_deleted_at ? toIsoString(row.link_deleted_at) : null,

        option_definitions: row.option_definitions.map(toModifierOptionDefinitionDto),
    };
}

function toModifierOptionDefinitionDto(row: ModifierOptionDefinitionRow): ModifierOptionDefinitionDto {
    return {
        id: row.id,
        modifier_definition_id: row.modifier_definition_id,
        name: row.name,
        position: row.position,
        price_adjustment: row.price_adjustment,
        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
        deleted_at: row.deleted_at ? toIsoString(row.deleted_at) : null,
    };
}


export function toProductVariantDefinitionDto(row: ProductVariantDefinitionRowWithRelations): ProductVariantDefinitionDto {
    return {
        id: row.id,
        product_definition_id: row.product_definition_id,
        title: row.title,
        is_default: row.is_default,
        price_id: row.price_id,
        is_active: row.is_active,
        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
        deleted_at: row.deleted_at ? toIsoString(row.deleted_at) : null,
        price: toPriceDto(row.price),
    };
}

export function toProductDefinitionDto(row: ProductDefinitionRowWithRelations): ProductDefinitionDto {
    return {
        id: row.id,
        identity: row.identity,
        managed_by: row.managed_by,
        owner_location_id: row.owner_location_id,
        category_definition_id: row.category_definition_id,
        title: row.title,
        description: row.description,
        image_url: row.image_url,
        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
        deleted_at: row.deleted_at ? toIsoString(row.deleted_at) : null,
        category_definition: row.category_definition ? toCategoryDefinitionDto(row.category_definition) : undefined,
        variant_definitions: row.variant_definitions?.map(toProductVariantDefinitionDto),
        tags: row.tags?.map(toProductDefinitionTagDto),
        modifier_definitions: row.modifier_definitions?.map(toProductModifierDefinitionDto),
    };
}
