import { eq } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { aliasedColumn } from "../../../utils";
import { productDefinitionModifierLinksTable, productDefinitionTagLinksTable } from "./product-definition-links";
import { modifierDefinitionsTable } from "../modifier/modifier-definition";
import { tagsTable } from "../tag";

/** The tag attached to a product via link table */
export const productDefinitionTagView = catalogSchema.view("product_definition_tag_view").as(qb =>
    qb
        .select({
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
        .from(productDefinitionTagLinksTable)
        .innerJoin(tagsTable, eq(tagsTable.id, productDefinitionTagLinksTable.tag_id)),
);

/** The modifier attached to a product via a link table */
export const productDefinitionModifierView = catalogSchema.view("product_definition_modifier_view").as(qb =>
    qb
        .select({
            link_modifier_definition_id: aliasedColumn(
                productDefinitionModifierLinksTable.modifier_definition_id,
                "link_modifier_definition_id",
            ),
            link_product_definition_id: aliasedColumn(productDefinitionModifierLinksTable.product_definition_id, "link_product_definition_id"),
            link_position: aliasedColumn(productDefinitionModifierLinksTable.position, "link_position"),
            link_created_at: aliasedColumn(productDefinitionModifierLinksTable.created_at, "link_created_at"),
            link_updated_at: aliasedColumn(productDefinitionModifierLinksTable.updated_at, "link_updated_at"),
            link_deleted_at: aliasedColumn(productDefinitionModifierLinksTable.deleted_at, "link_deleted_at"),

            modifier_definition_id: aliasedColumn(modifierDefinitionsTable.id, "modifier_definition_id"),
            modifier_definition_owner_location_id: aliasedColumn(
                modifierDefinitionsTable.owner_location_id,
                "modifier_definition_owner_location_id",
            ),
            modifier_definition_managed_by: aliasedColumn(
                modifierDefinitionsTable.managed_by,
                "modifier_definition_managed_by",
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
        })
        .from(productDefinitionModifierLinksTable)
        .innerJoin(
            modifierDefinitionsTable,
            eq(modifierDefinitionsTable.id, productDefinitionModifierLinksTable.modifier_definition_id),
        ),
);
