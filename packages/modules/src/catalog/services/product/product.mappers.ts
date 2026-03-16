import { toLocationDto } from "@/location";
import { toIsoString } from "@/utils/to-iso-string";
import type {
    ModifierOptionViewRow,
    PriceRow,
    ProductTagViewRow,
} from "@starter/database";
import type {
    ModifierOptionDto,
    PricingDto,
    ProductDto,
    ProductModifierDto,
    ProductTagDto,
    ProductVariantDto,
    TagDto,
} from "@starter/types";
import type {
    ProductViewRowWithRelations,
    ProductVariantViewRowWithRelations,
    ProductModifierViewRowWithRelations,
} from "../../repositories";
import { toPriceDto } from "../price/mappers";
import { toCategoryDto } from "../category/category.mappers";

function toPricingDto(basePrice: PriceRow): PricingDto {
    const price = toPriceDto(basePrice);
    return {
        base_price: price,
        price_with_tax: price,
        effective: {
            price,
            price_with_tax: price,
        },
    };
}

function toProductTagDto(row: ProductTagViewRow): ProductTagDto {
    return {
        id: row.tag_id,
        name: row.tag_name,
        key: row.tag_key,
        is_system: row.tag_is_system,
        created_at: toIsoString(row.tag_created_at),
        updated_at: toIsoString(row.tag_updated_at),
        product_id: row.product_id,
        position: row.link_position,
    };
}

function toModifierOptionDto(row: ModifierOptionViewRow): ModifierOptionDto {
    return {
        id: row.modifier_option_id,
        modifier_id: row.modifier_id,

        is_active: row.modifier_option_is_active,
        position: row.position,

        created_at: toIsoString(row.modifier_option_created_at),
        updated_at: toIsoString(row.modifier_option_updated_at),
        deleted_at: row.modifier_option_deleted_at
            ? toIsoString(row.modifier_option_deleted_at)
            : null,
        name: row.name,
        price_adjustment: row.price_adjustment
    };
}

function toProductModifierDto(row: ProductModifierViewRowWithRelations): ProductModifierDto {
    return {
        id: row.modifier_id,
        modifier_definition_id: row.link_modifier_definition_id,
        location_id: row.modifier_location_id,
        managed_by: row.modifier_definition_managed_by,
        name: row.modifier_definition_name,
        min_select: row.modifier_definition_min_select,
        max_select: row.modifier_definition_max_select,
        is_required: row.modifier_definition_is_required,
        is_active: row.modifier_is_active,

        created_at: toIsoString(row.modifier_created_at),
        updated_at: toIsoString(row.modifier_updated_at),
        deleted_at: row.modifier_deleted_at ? toIsoString(row.modifier_deleted_at) : null,

        product_id: row.product_id,
        position: row.link_position,
        options: row.options.map(toModifierOptionDto),
    };
}

export function toProductVariantDto(row: ProductVariantViewRowWithRelations): ProductVariantDto {
    return {
        id: row.variant_id,
        product_id: row.variant_product_id,

        title: row.variant_definition_title,
        is_default: row.variant_is_default,
        is_active: row.variant_is_active,
        sku: row.variant_sku,

        base_price_id: row.effective_price_id,
        base_price: toPriceDto(row.price),
        pricing: toPricingDto(row.price),

        created_at: toIsoString(row.variant_created_at),
        updated_at: toIsoString(row.variant_updated_at),
        deleted_at: row.variant_deleted_at ? toIsoString(row.variant_deleted_at) : null,
    };
}

export function toProductDto(row: ProductViewRowWithRelations): ProductDto {
    return {
        id: row.product_id,
        product_definition_id: row.product_definition_id,

        title: row.product_definition_title,
        description: row.product_definition_description,
        image_url: row.product_definition_image_url,
        identity: row.product_definition_identity,
        managed_by: row.product_definition_managed_by,
        location_id: row.product_location_id,
        category_id: row.product_category_id,
        status: row.product_status,
        published_at: row.product_published_at ? toIsoString(row.product_published_at) : null,
        is_sellable: row.is_sellable,

        created_at: toIsoString(row.product_created_at),
        updated_at: toIsoString(row.product_updated_at),
        deleted_at: row.product_deleted_at ? toIsoString(row.product_deleted_at) : null,

        location: row.location ? toLocationDto(row.location) : undefined,
        category: row.category ? toCategoryDto(row.category) : undefined,
        variants: row.variants?.map(toProductVariantDto),
        modifiers: row.modifiers?.map(toProductModifierDto),
        tags: row.tags?.map(toProductTagDto),
    };
}
