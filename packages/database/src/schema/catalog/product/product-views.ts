import { catalogSchema } from "../_schema";
import { productDefinitionsTable, variantDefinitionsTable } from "./product-definition";
import {
    productsTable,
    variantsTable,
} from "./product";
import { eq, sql } from "drizzle-orm";
import { aliasedColumn } from "../../../utils";
import { productDefinitionModifierLinksTable, productDefinitionTagLinksTable } from "./product-definition-links";
import { tagsTable } from "../tag";
import { modifiersTable } from "../modifier/modifier";
import { modifierDefinitionsTable } from "../modifier/modifier-definition";
import { categoriesTable } from "../category/category";

/** The sellable product with its joined definition */
export const productView = catalogSchema.view("product_view").as((qb) =>
    qb
        .select({
            product_id: aliasedColumn(productsTable.id, "product_id"),
            product_definition_id: aliasedColumn(productsTable.product_definition_id, "product_definition_id"),
            product_location_id: aliasedColumn(productsTable.location_id, "product_location_id"),
            product_category_id: aliasedColumn(categoriesTable.id, "product_category_id"),
            product_status: aliasedColumn(productsTable.status, "product_status"),
            product_published_at: aliasedColumn(productsTable.published_at, "product_published_at"),
            product_created_at: aliasedColumn(productsTable.created_at, "product_created_at"),
            product_updated_at: aliasedColumn(productsTable.updated_at, "product_updated_at"),
            product_deleted_at: aliasedColumn(productsTable.deleted_at, "product_deleted_at"),

            product_definition_id_ref: aliasedColumn(productDefinitionsTable.id, "product_definition_id_ref"),
            product_definition_identity: aliasedColumn(productDefinitionsTable.identity, "product_definition_identity"),
            product_definition_owner_location_id: aliasedColumn(productDefinitionsTable.owner_location_id, "product_definition_owner_location_id"),
            product_definition_category_definition_id: aliasedColumn(
                productDefinitionsTable.category_definition_id,
                "product_definition_category_definition_id",
            ),
            product_definition_managed_by: aliasedColumn(productDefinitionsTable.managed_by, "product_definition_managed_by"),
            product_definition_title: aliasedColumn(productDefinitionsTable.title, "product_definition_title"),
            product_definition_description: aliasedColumn(productDefinitionsTable.description, "product_definition_description"),
            product_definition_image_url: aliasedColumn(productDefinitionsTable.image_url, "product_definition_image_url"),
            product_definition_created_at: aliasedColumn(productDefinitionsTable.created_at, "product_definition_created_at"),
            product_definition_updated_at: aliasedColumn(productDefinitionsTable.updated_at, "product_definition_updated_at"),
            product_definition_deleted_at: aliasedColumn(productDefinitionsTable.deleted_at, "product_definition_deleted_at"),

            is_sellable: sql<boolean>`
                ${productsTable.status} = 'published'
                AND ${productsTable.deleted_at} IS NULL
                AND ${productDefinitionsTable.deleted_at} IS NULL
            `.as("is_sellable"),
        })
        .from(productsTable)
        .innerJoin(productDefinitionsTable, eq(productDefinitionsTable.id, productsTable.product_definition_id))
        .innerJoin(
            categoriesTable,
            sql`
                ${categoriesTable.category_definition_id} = ${productDefinitionsTable.category_definition_id}
                AND ${categoriesTable.location_id} = ${productsTable.location_id}
            `,
        ),
);

/** The sellable variant with its joined definition */
export const variantView = catalogSchema.view("variant_view").as((qb) =>
    qb
        .select({
            variant_id: aliasedColumn(variantsTable.id, "variant_id"),
            variant_product_id: aliasedColumn(variantsTable.product_id, "variant_product_id"),
            variant_definition_id: aliasedColumn(variantsTable.variant_definition_id, "variant_definition_id"),
            variant_is_default: aliasedColumn(variantsTable.is_default, "variant_is_default"),
            variant_is_active: aliasedColumn(variantsTable.is_active, "variant_is_active"),
            variant_sku: aliasedColumn(variantsTable.sku, "variant_sku"),
            variant_price_override_id: aliasedColumn(
                variantsTable.price_override_id,
                "variant_price_override_id",
            ),
            variant_created_at: aliasedColumn(variantsTable.created_at, "variant_created_at"),
            variant_updated_at: aliasedColumn(variantsTable.updated_at, "variant_updated_at"),
            variant_deleted_at: aliasedColumn(variantsTable.deleted_at, "variant_deleted_at"),

            variant_definition_id_ref: aliasedColumn(variantDefinitionsTable.id, "variant_definition_id_ref"),
            variant_definition_product_definition_id: aliasedColumn(variantDefinitionsTable.product_definition_id, "variant_definition_product_definition_id"),
            variant_definition_title: aliasedColumn(variantDefinitionsTable.title, "variant_definition_title"),
            variant_definition_is_default: aliasedColumn(variantDefinitionsTable.is_default, "variant_definition_is_default"),
            variant_definition_is_active: aliasedColumn(variantDefinitionsTable.is_active, "variant_definition_is_active"),
            variant_definition_price_id: aliasedColumn(variantDefinitionsTable.price_id, "variant_definition_price_id"),
            variant_definition_created_at: aliasedColumn(variantDefinitionsTable.created_at, "variant_definition_created_at"),
            variant_definition_updated_at: aliasedColumn(variantDefinitionsTable.updated_at, "variant_definition_updated_at"),
            variant_definition_deleted_at: aliasedColumn(variantDefinitionsTable.deleted_at, "variant_definition_deleted_at"),

            effective_price_id: sql<string>`
                coalesce(${variantsTable.price_override_id}, ${variantDefinitionsTable.price_id})
            `.as("effective_price_id"),
        })
        .from(variantsTable)
        .innerJoin(
            variantDefinitionsTable,
            eq(variantDefinitionsTable.id, variantsTable.variant_definition_id),
        ),
);

/** The tag attached to a sellable product via its product definition */
export const productTagView = catalogSchema.view("product_tag_view").as((qb) =>
    qb
        .select({
            product_id: aliasedColumn(productsTable.id, "product_id"),
            product_definition_id: aliasedColumn(productsTable.product_definition_id, "product_definition_id"),
            product_location_id: aliasedColumn(productsTable.location_id, "product_location_id"),

            link_product_definition_id: aliasedColumn(productDefinitionTagLinksTable.product_definition_id, "link_product_definition_id"),
            link_tag_id: aliasedColumn(productDefinitionTagLinksTable.tag_id, "link_tag_id"),
            link_position: aliasedColumn(productDefinitionTagLinksTable.position, "link_position"),
            link_created_at: aliasedColumn(productDefinitionTagLinksTable.created_at, "link_created_at"),
            link_updated_at: aliasedColumn(productDefinitionTagLinksTable.updated_at, "link_updated_at"),
            link_deleted_at: aliasedColumn(productDefinitionTagLinksTable.deleted_at, "link_deleted_at"),

            tag_id: aliasedColumn(tagsTable.id, "tag_id"),
            tag_name: aliasedColumn(tagsTable.name, "tag_name"),
            tag_is_system: aliasedColumn(tagsTable.is_system, "tag_is_system"),
            tag_key: aliasedColumn(tagsTable.key, "tag_key"),
            tag_created_at: aliasedColumn(tagsTable.created_at, "tag_created_at"),
            tag_updated_at: aliasedColumn(tagsTable.updated_at, "tag_updated_at"),
            tag_deleted_at: aliasedColumn(tagsTable.deleted_at, "tag_deleted_at"),
        })
        .from(productsTable)
        .innerJoin(
            productDefinitionTagLinksTable,
            eq(productDefinitionTagLinksTable.product_definition_id, productsTable.product_definition_id),
        )
        .innerJoin(tagsTable, eq(tagsTable.id, productDefinitionTagLinksTable.tag_id)),
);

/** The modifier attached to a sellable product at its location */
export const productModifierView = catalogSchema.view("product_modifier_view").as((qb) =>
    qb
        .select({
            product_id: aliasedColumn(productsTable.id, "product_id"),
            product_definition_id: aliasedColumn(productsTable.product_definition_id, "product_definition_id"),
            product_location_id: aliasedColumn(productsTable.location_id, "product_location_id"),

            link_modifier_definition_id: aliasedColumn(
                productDefinitionModifierLinksTable.modifier_definition_id,
                "link_modifier_definition_id",
            ),
            link_product_definition_id: aliasedColumn(
                productDefinitionModifierLinksTable.product_definition_id,
                "link_product_definition_id",
            ),
            link_position: aliasedColumn(productDefinitionModifierLinksTable.position, "link_position"),
            link_created_at: aliasedColumn(productDefinitionModifierLinksTable.created_at, "link_created_at"),
            link_updated_at: aliasedColumn(productDefinitionModifierLinksTable.updated_at, "link_updated_at"),
            link_deleted_at: aliasedColumn(productDefinitionModifierLinksTable.deleted_at, "link_deleted_at"),

            modifier_id: aliasedColumn(modifiersTable.id, "modifier_id"),
            modifier_definition_id: aliasedColumn(modifiersTable.modifier_definition_id, "modifier_definition_id"),
            modifier_location_id: aliasedColumn(modifiersTable.location_id, "modifier_location_id"),
            modifier_is_active: aliasedColumn(modifiersTable.is_active, "modifier_is_active"),
            modifier_created_at: aliasedColumn(modifiersTable.created_at, "modifier_created_at"),
            modifier_updated_at: aliasedColumn(modifiersTable.updated_at, "modifier_updated_at"),
            modifier_deleted_at: aliasedColumn(modifiersTable.deleted_at, "modifier_deleted_at"),

            modifier_definition_id_ref: aliasedColumn(
                modifierDefinitionsTable.id,
                "modifier_definition_id_ref",
            ),
            modifier_definition_managed_by: aliasedColumn(
                modifierDefinitionsTable.managed_by,
                "modifier_definition_managed_by",
            ),
            modifier_definition_owner_location_id: aliasedColumn(
                modifierDefinitionsTable.owner_location_id,
                "modifier_definition_owner_location_id",
            ),
            modifier_definition_name: aliasedColumn(
                modifierDefinitionsTable.name,
                "modifier_definition_name",
            ),
            modifier_definition_min_select: aliasedColumn(
                modifierDefinitionsTable.min_select,
                "modifier_definition_min_select",
            ),
            modifier_definition_max_select: aliasedColumn(
                modifierDefinitionsTable.max_select,
                "modifier_definition_max_select",
            ),
            modifier_definition_is_required: aliasedColumn(
                modifierDefinitionsTable.is_required,
                "modifier_definition_is_required",
            ),
            modifier_definition_created_at: aliasedColumn(
                modifierDefinitionsTable.created_at,
                "modifier_definition_created_at",
            ),
            modifier_definition_updated_at: aliasedColumn(
                modifierDefinitionsTable.updated_at,
                "modifier_definition_updated_at",
            ),
            modifier_definition_deleted_at: aliasedColumn(
                modifierDefinitionsTable.deleted_at,
                "modifier_definition_deleted_at",
            ),
        })
        .from(productsTable)
        .innerJoin(
            productDefinitionModifierLinksTable,
            eq(
                productDefinitionModifierLinksTable.product_definition_id,
                productsTable.product_definition_id,
            ),
        )
        .innerJoin(
            modifiersTable,
            sql`
                ${modifiersTable.modifier_definition_id} = ${productDefinitionModifierLinksTable.modifier_definition_id}
                AND ${modifiersTable.location_id} = ${productsTable.location_id}
            `,
        )
        .innerJoin(
            modifierDefinitionsTable,
            eq(modifierDefinitionsTable.id, modifiersTable.modifier_definition_id),
        ),
);
