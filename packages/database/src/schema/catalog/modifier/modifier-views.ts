import { and, eq, sql } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { aliasedColumn } from "../../../utils";
import { productsTable } from "../product/product";
import { modifierDefinitionsTable, modifierOptionDefinitionsTable } from "./modifier-definition";
import { modifiersTable, modifierOptionsTable } from "./modifier";
import { productDefinitionModifierLinksTable } from "../product/product-definition-links";

export const modifierView = catalogSchema.view("modifier_view").as((qb) =>
    qb
        .select({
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
            modifier_definition_name: aliasedColumn(modifierDefinitionsTable.name, "modifier_definition_name"),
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

            product_count: sql<number>`
                count(distinct ${productsTable.id})
                filter (where ${productsTable.deleted_at} is null)::int
            `.as("product_count"),
        })
        .from(modifiersTable)
        .innerJoin(
            modifierDefinitionsTable,
            and(
                eq(modifierDefinitionsTable.id, modifiersTable.modifier_definition_id),
                sql`${modifierDefinitionsTable.deleted_at} is null`,
            ),
        )
        .leftJoin(
            productDefinitionModifierLinksTable,
            and(
                eq(
                    productDefinitionModifierLinksTable.modifier_definition_id,
                    modifiersTable.modifier_definition_id,
                ),
                sql`${productDefinitionModifierLinksTable.deleted_at} is null`,
            ),
        )
        .leftJoin(
            productsTable,
            and(
                eq(productsTable.product_definition_id, productDefinitionModifierLinksTable.product_definition_id),
                eq(productsTable.location_id, modifiersTable.location_id),
                sql`${productsTable.deleted_at} is null`,
            ),
        )
        .where(sql`${modifiersTable.deleted_at} is null`)
        .groupBy(
            modifiersTable.id,
            modifiersTable.modifier_definition_id,
            modifiersTable.location_id,
            modifiersTable.is_active,
            modifiersTable.created_at,
            modifiersTable.updated_at,
            modifiersTable.deleted_at,
            modifierDefinitionsTable.id,
            modifierDefinitionsTable.managed_by,
            modifierDefinitionsTable.owner_location_id,
            modifierDefinitionsTable.name,
            modifierDefinitionsTable.min_select,
            modifierDefinitionsTable.max_select,
            modifierDefinitionsTable.is_required,
            modifierDefinitionsTable.created_at,
            modifierDefinitionsTable.updated_at,
            modifierDefinitionsTable.deleted_at,
        ),
);

export const modifierOptionView = catalogSchema.view("modifier_option_view").as((qb) =>
    qb
        .select({
            modifier_option_id: aliasedColumn(modifierOptionsTable.id, "modifier_option_id"),
            modifier_id: aliasedColumn(modifierOptionsTable.modifier_id, "modifier_id"),
            modifier_option_definition_id: aliasedColumn(
                modifierOptionsTable.modifier_option_definition_id,
                "modifier_option_definition_id",
            ),
            modifier_option_is_active: aliasedColumn(
                modifierOptionsTable.is_active,
                "modifier_option_is_active",
            ),
            modifier_option_position: aliasedColumn(modifierOptionsTable.position, "modifier_option_position"),
            modifier_option_price_adjustment_override: aliasedColumn(
                modifierOptionsTable.price_adjustment_override,
                "modifier_option_price_adjustment_override",
            ),
            modifier_option_created_at: aliasedColumn(
                modifierOptionsTable.created_at,
                "modifier_option_created_at",
            ),
            modifier_option_updated_at: aliasedColumn(
                modifierOptionsTable.updated_at,
                "modifier_option_updated_at",
            ),
            modifier_option_deleted_at: aliasedColumn(
                modifierOptionsTable.deleted_at,
                "modifier_option_deleted_at",
            ),

            modifier_option_definition_id_ref: aliasedColumn(
                modifierOptionDefinitionsTable.id,
                "modifier_option_definition_id_ref",
            ),
            modifier_option_definition_modifier_definition_id: aliasedColumn(
                modifierOptionDefinitionsTable.modifier_definition_id,
                "modifier_option_definition_modifier_definition_id",
            ),
            modifier_option_definition_name: aliasedColumn(
                modifierOptionDefinitionsTable.name,
                "modifier_option_definition_name",
            ),
            modifier_option_definition_price_adjustment: aliasedColumn(
                modifierOptionDefinitionsTable.price_adjustment,
                "modifier_option_definition_price_adjustment",
            ),
            modifier_option_definition_position: aliasedColumn(
                modifierOptionDefinitionsTable.position,
                "modifier_option_definition_position",
            ),
            modifier_option_definition_created_at: aliasedColumn(
                modifierOptionDefinitionsTable.created_at,
                "modifier_option_definition_created_at",
            ),
            modifier_option_definition_updated_at: aliasedColumn(
                modifierOptionDefinitionsTable.updated_at,
                "modifier_option_definition_updated_at",
            ),
            modifier_option_definition_deleted_at: aliasedColumn(
                modifierOptionDefinitionsTable.deleted_at,
                "modifier_option_definition_deleted_at",
            ),

            name: aliasedColumn(modifierOptionDefinitionsTable.name, "name"),
            position: sql<string>`
                coalesce(${modifierOptionsTable.position}, ${modifierOptionDefinitionsTable.position})
            `.as("position"),
            price_adjustment: sql<number>`
                coalesce(
                    ${modifierOptionsTable.price_adjustment_override},
                    ${modifierOptionDefinitionsTable.price_adjustment}
                )
            `.as("price_adjustment"),
        })
        .from(modifierOptionsTable)
        .innerJoin(
            modifierOptionDefinitionsTable,
            eq(modifierOptionDefinitionsTable.id, modifierOptionsTable.modifier_option_definition_id),
        ),
);
