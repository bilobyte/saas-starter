import { catalogSchema } from "../_schema";
import { primaryKey, index, uuid } from "drizzle-orm/pg-core";
import { timestampColumns } from "../../../common/timestamp-columns";
import { positionColumn } from "@/common/position-column";
import { productDefinitionsTable } from "../product/product-definition";
import { modifierDefinitionsTable } from "../modifier/modifier-definition";
import { tagsTable } from "../tag";
import { relations } from "drizzle-orm";

export const productDefinitionModifierLinksTable = catalogSchema.table("product_definition_modifier_links", {
    modifier_definition_id: uuid("modifier_definition_id")
        .notNull()
        .references(() => modifierDefinitionsTable.id, {
            onUpdate: "cascade",
            onDelete: "cascade",
        }),
    product_definition_id: uuid("product_definition_id")
        .notNull()
        .references(() => productDefinitionsTable.id, {
            onUpdate: "cascade",
            onDelete: "cascade",
        }),
    position: positionColumn(),
    ...timestampColumns(),
},
    (table) => [
        primaryKey({ columns: [table.modifier_definition_id, table.product_definition_id] }),
        index("product_definition_modifier_link_product_position_idx").on(
            table.product_definition_id,
            table.position,
        ),
    ],
);

export const productDefinitionModifierLinkTableRelations = relations(productDefinitionModifierLinksTable, ({ one }) => ({
    modifierDefinition: one(modifierDefinitionsTable, {
        fields: [productDefinitionModifierLinksTable.modifier_definition_id],
        references: [modifierDefinitionsTable.id]
    }),
    productDefinition: one(productDefinitionsTable, {
        fields: [productDefinitionModifierLinksTable.product_definition_id],
        references: [productDefinitionsTable.id]
    })
}))

export const productDefinitionTagLinksTable = catalogSchema.table('product_definition_tag_links', {
    product_definition_id: uuid('product_definition_id').notNull().references(() => productDefinitionsTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    tag_id: uuid('tag_id').notNull().references(() => tagsTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    position: positionColumn(),
    ...timestampColumns(),
}, (table) => [
    primaryKey({ columns: [table.product_definition_id, table.tag_id] }),
    index("product_definition_tag_link_product_position_idx").on(
        table.product_definition_id,
        table.position,
    ),
]);

export const productDefinitionTagLinksTableRelations = relations(productDefinitionTagLinksTable, ({ one }) => ({
    productDefinition: one(productDefinitionsTable, {
        fields: [productDefinitionTagLinksTable.product_definition_id],
        references: [productDefinitionsTable.id],
    }),
    tag: one(tagsTable, {
        fields: [productDefinitionTagLinksTable.tag_id],
        references: [tagsTable.id],
    }),
}));
