import { boolean, check, index, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { catalogSchema } from "../_schema";
import { productDefinitionsTable, variantDefinitionsTable } from "./product-definition";
import { locationsTable } from "../../org";
import { timestampColumns } from "@/common/timestamp-columns";
import { relations, sql } from "drizzle-orm";
import { pricesTable } from "../price";

// ============================================================
// PRODUCT
// ============================================================

export const productsTable = catalogSchema.table("products", {
    id: uuid("id").primaryKey().defaultRandom(),

    product_definition_id: uuid("product_definition_id")
        .notNull()
        .references(() => productDefinitionsTable.id, {
            onUpdate: "cascade",
            onDelete: "restrict",
        }),

    location_id: uuid("location_id")
        .notNull()
        .references(() => locationsTable.id, {
            onUpdate: "cascade",
            onDelete: "cascade",
        }),

    status: text("status", {
        enum: ["draft", "published", "proposed", "rejected"],
    })
        .notNull()
        .default("draft"),

    published_at: timestamp("published_at"),

    ...timestampColumns(),
},
    (t) => [
        uniqueIndex("products_unique_definition_location_pair").on(t.product_definition_id, t.location_id),
        index("products_location_idx").on(t.location_id),
        index("products_definition_idx").on(t.product_definition_id),
        index("products_status_idx").on(t.status),
        index("products_loc_sellable_idx")
            .on(t.location_id, t.product_definition_id)
            .where(
                sql`status = 'published' AND deleted_at IS NULL`,
            ),
    ],
);

// ============================================================
// VARIANT
// ============================================================

export const variantsTable = catalogSchema.table(
    "variants",
    {
        id: uuid("id").primaryKey().defaultRandom(),

        product_id: uuid("product_id")
            .notNull()
            .references(() => productsTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),

        variant_definition_id: uuid("variant_definition_id")
            .notNull()
            .references(() => variantDefinitionsTable.id, {
                onUpdate: "cascade",
                onDelete: "cascade",
            }),

        is_default: boolean("is_default").notNull().default(false),
        is_active: boolean("is_active").notNull().default(true),
        sku: text("sku"),

        price_override_id: uuid("price_override_id")
            .notNull()
            .references(() => pricesTable.id, {
                onUpdate: "cascade",
                onDelete: "restrict",
            }),

        ...timestampColumns(),
    },
    (t) => [
        index("variants_product_idx").on(t.product_id),
        index("variants_definition_idx").on(t.variant_definition_id),
        index("variants_price_override_idx").on(t.price_override_id),
        index("variants_active_idx").on(t.product_id, t.is_active),

        uniqueIndex("variants_unique_definition_product_pair").on(t.variant_definition_id, t.product_id),
        uniqueIndex("variants_one_default_per_product").on(t.product_id).where(sql`is_default`),
        uniqueIndex("variants_unique_sku")
            .on(t.product_id, t.sku)
            .where(sql`sku IS NOT NULL`),
        check(
            "variants_default_must_be_active_check",
            sql`(NOT ${t.is_default}) OR ${t.is_active}`,
        ),
    ],
);

// ============================================================
// RELATIONS
// ============================================================

export const productsRelations = relations(productsTable, ({ one, many }) => ({
    productDefinition: one(productDefinitionsTable, {
        fields: [productsTable.product_definition_id],
        references: [productDefinitionsTable.id],
    }),
    location: one(locationsTable, {
        fields: [productsTable.location_id],
        references: [locationsTable.id],
    }),
    variants: many(variantsTable),
}));

export const variantsRelations = relations(variantsTable, ({ one }) => ({
    product: one(productsTable, {
        fields: [variantsTable.product_id],
        references: [productsTable.id],
    }),
    variantDefinition: one(variantDefinitionsTable, {
        fields: [variantsTable.variant_definition_id],
        references: [variantDefinitionsTable.id],
    }),
    priceOverride: one(pricesTable, {
        fields: [variantsTable.price_override_id],
        references: [pricesTable.id],
    }),
}));
