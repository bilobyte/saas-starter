import { uuid, text, index, uniqueIndex, check } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { timestampColumns } from "../../../common/timestamp-columns";
import { managedByColumn } from "@/common/managed-by-column";
import { locationsTable } from "../../org";
import { productDefinitionsTable } from "../product/product-definition";
import { categoriesTable } from "./category";

// ============================================================
// CATEGORY DEFINITION
// ============================================================

export const categoryDefinitionsTable = catalogSchema.table("category_definitions", {
    id: uuid("id").primaryKey().defaultRandom(),
    managed_by: managedByColumn(),
    owner_location_id: uuid("owner_location_id").references(() => locationsTable.id, {
        onUpdate: "cascade",
        onDelete: "restrict",
    }),
    name: text("name").notNull(),
    kind: text("kind", { enum: ["main", "side", "drink", "dessert"] }).notNull(),
    ...timestampColumns(),
},
    (table) => [
        index("category_definition_managed_by_idx").on(table.managed_by),
        index("category_definition_owner_location_idx")
            .on(table.owner_location_id)
            .where(sql`owner_location_id IS NOT NULL`),
        index("category_definition_name_idx").on(table.name),
        uniqueIndex("category_definition_unique_org_name_kind")
            .on(table.name, table.kind)
            .where(sql`owner_location_id IS NULL`),
        uniqueIndex("category_definition_unique_location_name_kind")
            .on(table.owner_location_id, table.name, table.kind)
            .where(sql`owner_location_id IS NOT NULL`),
        check(
            "category_definitions_managed_by_owner_location_id_check",
            sql`
                (managed_by = 'organization' AND owner_location_id IS NULL)
                  OR
                (managed_by = 'location' AND owner_location_id IS NOT NULL)
            `,
        ),
    ],
).enableRLS();

// ============================================================
// RELATIONS
// ============================================================

export const categoryDefinitionsRelations = relations(categoryDefinitionsTable, ({ one, many }) => ({
    ownerLocation: one(locationsTable, {
        fields: [categoryDefinitionsTable.owner_location_id],
        references: [locationsTable.id],
    }),
    productDefinitions: many(productDefinitionsTable),
    categories: many(categoriesTable),
}));
