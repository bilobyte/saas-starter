import { boolean, index, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { timestampColumns } from "../../../common/timestamp-columns";
import { locationsTable } from "../../org";
import { priceColumn } from "@/common/price-column";
import { modifierDefinitionsTable, modifierOptionDefinitionsTable } from "./modifier-definition";
import { positionColumn } from "@/common/position-column";

export const modifiersTable = catalogSchema.table(
    "modifiers",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        modifier_definition_id: uuid("modifier_definition_id")
            .notNull()
            .references(() => modifierDefinitionsTable.id, {
                onUpdate: "cascade",
                onDelete: "restrict",
            }),
        location_id: uuid("location_id")
            .notNull()
            .references(() => locationsTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),
        is_active: boolean("is_active").notNull().default(true),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("modifiers_unique_definition_location_pair").on(
            table.modifier_definition_id,
            table.location_id,
        ),
        index("modifiers_definition_idx").on(table.modifier_definition_id),
        index("modifiers_active_idx").on(table.location_id, table.is_active),
    ],
).enableRLS();

export const modifierOptionsTable = catalogSchema.table(
    "modifier_options",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        modifier_id: uuid("modifier_id")
            .notNull()
            .references(() => modifiersTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),
        modifier_option_definition_id: uuid("modifier_option_definition_id")
            .notNull()
            .references(() => modifierOptionDefinitionsTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),
        is_active: boolean("is_active").notNull().default(true),
        position: positionColumn(),
        price_adjustment_override: priceColumn("price_adjustment_override"),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("modifier_options_unique_definition_modifier_pair").on(
            table.modifier_option_definition_id,
            table.modifier_id,
        ),
        index("modifier_options_modifier_position_idx").on(table.modifier_id, table.position),
        index("modifier_options_active_idx").on(table.modifier_id, table.is_active),
    ],
).enableRLS();

export const modifiersRelations = relations(modifiersTable, ({ one, many }) => ({
    modifierDefinition: one(modifierDefinitionsTable, {
        fields: [modifiersTable.modifier_definition_id],
        references: [modifierDefinitionsTable.id],
    }),
    location: one(locationsTable, {
        fields: [modifiersTable.location_id],
        references: [locationsTable.id],
    }),
    options: many(modifierOptionsTable),
}));

export const modifierOptionsRelations = relations(modifierOptionsTable, ({ one }) => ({
    modifier: one(modifiersTable, {
        fields: [modifierOptionsTable.modifier_id],
        references: [modifiersTable.id],
    }),
    modifierOptionDefinition: one(modifierOptionDefinitionsTable, {
        fields: [modifierOptionsTable.modifier_option_definition_id],
        references: [modifierOptionDefinitionsTable.id],
    }),
}));
