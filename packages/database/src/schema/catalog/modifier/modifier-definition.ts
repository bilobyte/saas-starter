import {
    uuid,
    text,
    integer,
    boolean,
    index,
    uniqueIndex,
    check,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { timestampColumns } from "../../../common/timestamp-columns";
import { locationsTable } from "../../org";
import { positionColumn } from "@/common/position-column";
import { priceColumn } from "@/common/price-column";
import { managedByColumn } from "@/common/managed-by-column";
import { modifiersTable, modifierOptionsTable } from "./modifier";
import { productDefinitionModifierLinksTable } from "../product/product-definition-links";

export const modifierDefinitionsTable = catalogSchema.table("modifier_definitions", {
    id: uuid("id").primaryKey().defaultRandom(),
    managed_by: managedByColumn().default("organization"),
    owner_location_id: uuid("owner_location_id").references(() => locationsTable.id, {
        onUpdate: "cascade",
        onDelete: "restrict",
    }),
    name: text("name").notNull(),
    min_select: integer("min_select").notNull().default(0),
    max_select: integer("max_select"),
    is_required: boolean("is_required").notNull().default(false),
    ...timestampColumns(),
},
    (table) => [
        index("modifier_definition_managed_by_idx").on(table.managed_by),
        index("modifier_definition_owner_location_idx")
            .on(table.owner_location_id)
            .where(sql`owner_location_id IS NOT NULL`),
        index("modifier_definition_name_idx").on(table.name),
        uniqueIndex("modifier_definition_unique_org_name")
            .on(table.name)
            .where(sql`owner_location_id IS NULL`),
        uniqueIndex("modifier_definition_unique_location_name")
            .on(table.owner_location_id, table.name)
            .where(sql`owner_location_id IS NOT NULL`),
        check(
            "modifier_definitions_managed_by_owner_location_id_check",
            sql`
                (managed_by = 'organization' AND owner_location_id IS NULL)
                  OR
                (managed_by = 'location' AND owner_location_id IS NOT NULL)
            `,
        ),
        check(
            "modifier_definitions_max_select_check",
            sql`${table.max_select} IS NULL OR ${table.max_select} >= ${table.min_select}`,
        ),
    ],
).enableRLS();

export const modifierOptionDefinitionsTable = catalogSchema.table(
    "modifier_option_definitions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        modifier_definition_id: uuid("modifier_definition_id")
            .notNull()
            .references(() => modifierDefinitionsTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),
        name: text("name").notNull(),
        price_adjustment: priceColumn("price_adjustment"),
        position: positionColumn(),
        ...timestampColumns(),
    },
    (table) => [
        index("modifier_option_definition_modifier_position_idx").on(
            table.modifier_definition_id,
            table.position,
            table.name,
        ),
        uniqueIndex("modifier_option_definition_unique_name").on(
            table.modifier_definition_id,
            table.name,
        ),
    ],
).enableRLS();

export const modifierDefinitionsRelations = relations(modifierDefinitionsTable, ({ one, many }) => ({
    ownerLocation: one(locationsTable, {
        fields: [modifierDefinitionsTable.owner_location_id],
        references: [locationsTable.id],
    }),
    options: many(modifierOptionDefinitionsTable),
    modifiers: many(modifiersTable),
    productDefinitions_links: many(productDefinitionModifierLinksTable),
}));

export const modifierOptionDefinitionsRelations = relations(
    modifierOptionDefinitionsTable,
    ({ one, many }) => ({
        modifierDefinition: one(modifierDefinitionsTable, {
            fields: [modifierOptionDefinitionsTable.modifier_definition_id],
            references: [modifierDefinitionsTable.id],
        }),
        modifierOptions: many(modifierOptionsTable),
    }),
);
