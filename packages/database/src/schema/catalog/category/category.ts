import { uuid, text, index, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { productsTable } from "../product/product";
import { timestampColumns } from "../../../common/timestamp-columns";
import { positionColumn } from "@/common/position-column";
import { locationsTable } from "../../org";
import { categoryDefinitionsTable } from "./category-definition";

// ============================================================
// CATEGORY
// ============================================================

export const categoriesTable = catalogSchema.table(
    "categories",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        category_definition_id: uuid("category_definition_id")
            .notNull()
            .references(() => categoryDefinitionsTable.id, {
                onUpdate: "cascade",
                onDelete: "restrict",
            }),

        location_id: uuid("location_id")
            .notNull()
            .references(() => locationsTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),
        visibility: text("visibility", { enum: ["visible", "hidden"] }).notNull().default("visible"),
        position: positionColumn(),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("categories_unique_definition_location_pair").on(table.category_definition_id, table.location_id),
        index("categories_location_position_idx").on(table.location_id, table.position),
        index("categories_definition_idx").on(table.category_definition_id),
        index("categories_visibility_idx").on(table.location_id, table.visibility),
    ],
).enableRLS();

// ============================================================
// RELATIONS
// ============================================================

export const categoriesRelations = relations(categoriesTable, ({ one, many }) => ({
    categoryDefinition: one(categoryDefinitionsTable, {
        fields: [categoriesTable.category_definition_id],
        references: [categoryDefinitionsTable.id],
    }),
    location: one(locationsTable, {
        fields: [categoriesTable.location_id],
        references: [locationsTable.id],
    }),
    products: many(productsTable),
}));
